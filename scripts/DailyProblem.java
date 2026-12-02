import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Stream;

class DailyProblem {
    private static final String START = "<!-- daily-problem:start -->";
    private static final String END = "<!-- daily-problem:end -->";
    private static final String ARENA_START = "<!-- arena:start -->";
    private static final String ARENA_END = "<!-- arena:end -->";
    private static final String TIER_START = "<!-- study-tier:start -->";
    private static final String TIER_END = "<!-- study-tier:end -->";
    private static final int SILVER_TARGET = 5;
    private static final LocalDate FIRST_DAY = LocalDate.of(2026, 12, 2);
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private static final List<Member> MEMBERS = List.of(
        new Member("minggure", "전민규"), new Member("ehdduddl", "최동영")
    );
    private static final Set<String> SUPPORT_FILES = Set.of("readme", "license", "sample", "example");
    private static final Pattern HTML_TITLE = Pattern.compile("<title[^>]*>(.*?)</title>", Pattern.DOTALL);
    private static final int COURSE_DAYS = 90;
    private static final List<Problem> COURSE = loadCourse();

    private enum Site {
        BAEKJOON("백준", "https://www.acmicpc.net/problem/"),
        PROGRAMMERS("프로그래머스", "https://school.programmers.co.kr/learn/courses/30/lessons/");

        final String label;
        final String baseUrl;

        Site(String label, String baseUrl) {
            this.label = label;
            this.baseUrl = baseUrl;
        }
    }

    private record Problem(Site site, int id, String title, String level, String hint) {
        String url() {
            return site.baseUrl + id;
        }
    }

    private record Member(String account, String name) {}

    public static void main(String[] args) throws IOException, InterruptedException {
        LocalDate day = LocalDate.now(SEOUL);
        if (day.isBefore(FIRST_DAY)) {
            day = FIRST_DAY;
        }
        update(day);
    }

    static void update(LocalDate day) throws IOException, InterruptedException {
        int courseDay = Math.toIntExact(ChronoUnit.DAYS.between(FIRST_DAY, day)) + 1;
        Path readme = Path.of("README.md");
        String original = Files.readString(readme);
        int start = original.indexOf(START);
        int end = original.indexOf(END);
        if (start < 0 || end < start) {
            throw new IllegalStateException("README의 오늘의 문제 표시 영역이 없습니다.");
        }

        int arenaStart = original.indexOf(ARENA_START, start);
        int arenaEnd = original.indexOf(ARENA_END, arenaStart);
        if (arenaStart < 0 || arenaEnd < arenaStart || arenaEnd > end) {
            throw new IllegalStateException("오늘의 문제 카드의 주간 아레나 표시 영역이 없습니다.");
        }
        String arena = original.substring(arenaStart, arenaEnd + ARENA_END.length());
        Map<Member, List<Path>> solutions = solutionFiles();
        String content;
        if (courseDay > COURSE_DAYS) {
            content = "<table>\n" + arenaRow(arena) + "\n<tr><td colspan=\"2\"><strong>"
                + COURSE_DAYS + "일 과정 완료!</strong> 이번 과정의 문제를 모두 공개했습니다.</td></tr>\n</table>";
        } else {
            Problem problem = select(courseDay);
            String dateLine = "<p><strong>" + day + " · " + courseDay + "/" + COURSE_DAYS + "일차</strong></p>";
            String current = original.substring(start + START.length(), end);
            String titlePrefix = "<h3><a href=\"" + problem.url() + "\">";
            String titleLine = current.contains(dateLine)
                ? current.lines().filter(line -> line.startsWith(titlePrefix)).findFirst().orElse(null)
                : null;
            if (titleLine == null) {
                titleLine = titlePrefix + escapeHtml(liveTitle(problem)) + "</a></h3>";
            }
            content = missionCard(problem, dateLine, titleLine, solutions, arena);
        }
        String updated = original.substring(0, start + START.length())
            + "\n" + content + "\n\n" + collapsed("지난 문제 보관함", archive(courseDay, solutions))
            + "\n" + original.substring(end);
        int tierStart = updated.indexOf(TIER_START);
        int tierEnd = updated.indexOf(TIER_END);
        if (tierStart < 0 || tierEnd < tierStart) {
            throw new IllegalStateException("README의 공동 스터디 티어 표시 영역이 없습니다.");
        }
        updated = updated.substring(0, tierStart + TIER_START.length())
            + "\n" + studyTier(courseDay, solutions) + "\n" + updated.substring(tierEnd);
        if (!updated.equals(original)) {
            Files.writeString(readme, updated);
        }
    }

    private static String studyTier(int courseDay, Map<Member, List<Path>> solutions) {
        long sharedSilver = COURSE.stream().limit(Math.min(courseDay, COURSE_DAYS))
            .filter(problem -> problem.site() == Site.BAEKJOON && problem.level().startsWith("Silver "))
            .filter(problem -> MEMBERS.stream().allMatch(member -> findSolution(member, problem, solutions).isPresent()))
            .count();
        boolean promoted = sharedSilver >= SILVER_TARGET;
        String badge = promoted ? "silver" : "bronze";
        String tier = promoted ? "실버 · Silver" : "브론즈 · Bronze";
        String progress = promoted
            ? "실버 승급 완료 · 공동 풀이 " + sharedSilver + "문제"
            : "실버 승급까지 <strong>" + sharedSilver + "/" + SILVER_TARGET + "</strong>";
        return "<table>\n<tr>\n"
            + "<td align=\"center\"><img src=\"./docs/ui/study-tier-" + badge + ".png\""
            + " width=\"52\" height=\"52\" alt=\"\"></td>\n"
            + "<td><strong>" + tier + "</strong><br>전민규 · 최동영<br>" + progress + "</td>\n"
            + "</tr>\n</table>\n\n"
            + "공개된 백준 실버 문제 " + SILVER_TARGET + "개를 두 사람 모두 풀면 실버로 승급합니다.";
    }

    private static List<Problem> loadCourse() {
        Path catalog = Path.of("curriculum/problems.tsv");
        List<String> rows;
        try {
            rows = Files.readAllLines(catalog);
        } catch (IOException error) {
            throw new UncheckedIOException("문제 목록을 읽을 수 없습니다.", error);
        }

        var problems = new ArrayList<Problem>();
        var seen = new HashSet<String>();
        for (String row : rows) {
            if (row.isBlank() || row.startsWith("#")) {
                continue;
            }
            String[] fields = row.split("\t", -1);
            if (fields.length != 5 || fields[2].isBlank() || fields[3].isBlank() || fields[4].isBlank()) {
                throw new IllegalArgumentException("문제 목록 형식 오류: " + row);
            }
            Site site = Site.valueOf(fields[0]);
            int id = Integer.parseInt(fields[1]);
            Site expected = problems.size() % 2 == 0 ? Site.BAEKJOON : Site.PROGRAMMERS;
            if (id <= 0 || site != expected || !seen.add(site.name() + "/" + id)) {
                throw new IllegalArgumentException("사이트 순서나 문제 번호를 확인하세요: " + row);
            }
            problems.add(new Problem(site, id, fields[2], fields[3], fields[4]));
        }
        if (problems.size() != COURSE_DAYS) {
            throw new IllegalArgumentException("90개 문제가 필요합니다. 현재 " + problems.size() + "개입니다.");
        }
        return List.copyOf(problems);
    }

    private static Problem select(int courseDay) {
        return COURSE.get(courseDay - 1);
    }

    private static String liveTitle(Problem problem) throws InterruptedException {
        HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();
        HttpRequest request = HttpRequest.newBuilder(URI.create(problem.url()))
            .timeout(Duration.ofSeconds(8)).build();
        try {
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            var match = HTML_TITLE.matcher(response.body());
            if (response.statusCode() == 200 && match.find()) {
                String pageTitle = match.group(1).strip();
                if (problem.site() == Site.BAEKJOON) {
                    String prefix = problem.id() + "번";
                    if (pageTitle.startsWith(prefix) && pageTitle.contains(":")) {
                        return pageTitle.substring(pageTitle.indexOf(':') + 1).strip();
                    }
                } else {
                    String prefix = "코딩테스트 연습 - ";
                    int end = pageTitle.lastIndexOf(" | 프로그래머스");
                    if (pageTitle.startsWith(prefix) && end > prefix.length()) {
                        return pageTitle.substring(prefix.length(), end).strip();
                    }
                }
            }
        } catch (IOException error) {
            System.out.println("문제 페이지 조회 실패. 저장된 제목을 사용합니다.");
        }
        return problem.title();
    }

    private static String escapeHtml(String text) {
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace("\"", "&quot;");
    }

    private static String problemLink(Problem problem, String title) {
        String escaped = escapeHtml(title).replace("[", "&#91;").replace("]", "&#93;");
        return "[" + escaped + "](" + problem.url() + ")";
    }

    private static String missionCard(Problem problem, String dateLine, String titleLine,
            Map<Member, List<Path>> solutions, String arena) {
        var rows = new ArrayList<String>();
        rows.add("<table>");
        rows.add(arenaRow(arena));
        rows.add("<tr><td colspan=\"2\"><picture>");
        rows.add("<source media=\"(max-width: 1120px)\" "
            + "srcset=\"https://raw.githubusercontent.com/minggure/algorithm/main/assets/daily-mission-mobile.png\">");
        rows.add("<img src=\"./assets/daily-mission-card.png\" alt=\"\">");
        rows.add("</picture></td></tr>");
        rows.add("<tr><td colspan=\"2\">");
        rows.add(titleLine);
        rows.add("<p><strong>" + escapeHtml(problem.level()) + "</strong> · "
            + problem.site().label + " " + problem.id() + "번</p>");
        rows.add(dateLine);
        rows.add("</td></tr>");
        String buttonImage = "./docs/ui/solve-" + problem.site().name().toLowerCase(Locale.ROOT) + ".png";
        rows.add("<tr><td colspan=\"2\" align=\"center\"><a href=\"" + problem.url()
            + "\" target=\"_blank\" rel=\"noopener noreferrer\">"
            + "<img src=\"" + buttonImage + "\" width=\"216\" alt=\"" + problem.site().label
            + "에서 풀기\"></a></td></tr>");
        rows.add("<tr>");
        for (int index = 0; index < MEMBERS.size(); index++) {
            Member member = MEMBERS.get(index);
            String status = findSolution(member, problem, solutions)
                .map(path -> "<strong>✅ 오늘의 문제풀이 완료!</strong><br>"
                    + "<a href=\"./" + escapeHtml(relativeUrl(path)) + "\">어떻게 풀었을까?</a>")
                .orElse("○ 오늘 문제를 풀지 않았어요!");
            String language = index == 0 ? "Java" : "Python";
            rows.add("<td width=\"50%\"><strong>" + member.name() + "</strong> · " + language
                + "<br>" + status + "</td>");
        }
        rows.add("</tr>");
        rows.add("<tr><td colspan=\"2\"><details><summary>힌트 보기</summary>");
        rows.add("<p>" + escapeHtml(problem.hint()).replaceAll("`([^`]+)`", "<code>$1</code>") + "</p>");
        rows.add("</details></td></tr>");
        rows.add("</table>");
        return String.join("\n", rows);
    }

    private static String arenaRow(String arena) {
        return "<tr><td colspan=\"2\" align=\"center\">\n<h3>⚔ 주간 아레나</h3>\n"
            + arena + "\n</td></tr>";
    }

    private static String collapsed(String title, String body) {
        return "<details>\n<summary>" + title + "</summary>\n\n" + body + "\n\n</details>";
    }

    private static String archive(int courseDay, Map<Member, List<Path>> solutions) {
        int lastDay = Math.min(courseDay - 1, COURSE_DAYS);
        if (lastDay == 0) {
            return "지난 문제는 다음 문제 공개 후 여기에 표시됩니다.";
        }
        var rows = new ArrayList<String>();
        rows.add("| 일차 | 날짜 (KST) | 문제 | 전민규 | 최동영 |");
        rows.add("| --- | --- | --- | --- | --- |");
        for (int index = lastDay; index >= 1; index--) {
            Problem problem = select(index);
            var cells = new ArrayList<String>();
            cells.add(Integer.toString(index));
            cells.add(FIRST_DAY.plusDays(index - 1L).toString());
            cells.add(problem.site().label + " " + problem.id() + " · " + problemLink(problem, problem.title()));
            for (Member member : MEMBERS) {
                cells.add(solutionStatus(member, problem, solutions));
            }
            rows.add("| " + String.join(" | ", cells) + " |");
        }
        return String.join("\n", rows);
    }

    private static String solutionStatus(Member member, Problem problem, Map<Member, List<Path>> solutions) {
        return findSolution(member, problem, solutions)
            .map(path -> "✅ [풀이 보기](./" + relativeUrl(path) + ")")
            .orElse("—");
    }

    private static Optional<Path> findSolution(Member member, Problem problem,
            Map<Member, List<Path>> solutions) {
        Path root = Path.of(member.account());
        Pattern problemFolder = Pattern.compile("^" + problem.id() + "(?:$|[. _-].*)");
        return solutions.get(member).stream()
            .filter(path -> matchesSolution(root.relativize(path), problem, problemFolder))
            .findFirst();
    }

    private static Map<Member, List<Path>> solutionFiles() throws IOException {
        var files = new LinkedHashMap<Member, List<Path>>();
        for (Member member : MEMBERS) {
            Path root = Path.of(member.account());
            if (Files.isDirectory(root)) {
                try (Stream<Path> paths = Files.walk(root)) {
                    files.put(member, paths.filter(Files::isRegularFile).sorted().toList());
                }
            } else {
                files.put(member, List.of());
            }
        }
        return files;
    }

    static int[] dungeonCredits() throws IOException {
        int published = (int) Math.min(COURSE_DAYS,
            Math.max(1, ChronoUnit.DAYS.between(FIRST_DAY, LocalDate.now(SEOUL)) + 1));
        var solutions = solutionFiles();
        int[] credits = new int[MEMBERS.size() + 1];
        var warmup = new Problem(Site.BAEKJOON, 2557, "Hello World", "Bronze V", "");
        for (int day = 0; day <= published; day++) {
            Problem problem = day == 0 ? warmup : select(day);
            int solved = 0;
            for (int index = 0; index < MEMBERS.size(); index++) {
                if (findSolution(MEMBERS.get(index), problem, solutions).isPresent()) {
                    credits[index]++;
                    solved++;
                }
            }
            if (solved == MEMBERS.size()) {
                credits[MEMBERS.size()]++;
            }
        }
        return credits;
    }

    private static String relativeUrl(Path path) {
        URI base = Path.of("").toAbsolutePath().toUri();
        return base.relativize(path.toAbsolutePath().toUri()).toASCIIString()
            .replace("(", "%28").replace(")", "%29");
    }

    private static boolean matchesSolution(Path relative, Problem problem, Pattern problemFolder) {
        String file = relative.getFileName().toString().toLowerCase(Locale.ROOT);
        int dot = file.lastIndexOf('.');
        if (dot <= 0 || SUPPORT_FILES.contains(file.substring(0, dot))
            || Set.of(".md", ".txt", ".in", ".out").contains(file.substring(dot))) {
            return false;
        }
        boolean siteMatches = false;
        boolean idMatches = problemFolder.matcher(file.substring(0, dot)).matches();
        for (Path part : relative) {
            String segment = part.toString();
            siteMatches |= segment.equals(problem.site().label)
                || segment.equalsIgnoreCase(problem.site().name());
            idMatches |= problemFolder.matcher(segment).matches();
        }
        return siteMatches && idMatches;
    }
}
