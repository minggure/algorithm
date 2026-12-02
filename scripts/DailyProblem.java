import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Stream;

class DailyProblem {
    private static final String START = "<!-- daily-problem:start -->";
    private static final String END = "<!-- daily-problem:end -->";
    private static final LocalDate FIRST_DAY = LocalDate.of(2026, 12, 2);
    private static final LocalTime PUBLICATION_TIME = LocalTime.of(8, 0);
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private static final List<Member> MEMBERS = List.of(
        new Member("minggure", "전민규"), new Member("ehdduddl", "최동영")
    );
    private static final Set<String> SUPPORT_FILES = Set.of("readme", "license", "sample", "example");
    private static final Pattern HTML_TITLE = Pattern.compile("<title[^>]*>(.*?)</title>", Pattern.DOTALL);
    private static final List<Problem> BAEKJOON = List.of(
        new Problem(Site.BAEKJOON, 10818, "최소, 최대", "Bronze III"),
        new Problem(Site.BAEKJOON, 2562, "최댓값", "Bronze III"),
        new Problem(Site.BAEKJOON, 2577, "숫자의 개수", "Bronze II"),
        new Problem(Site.BAEKJOON, 3052, "나머지", "Bronze II"),
        new Problem(Site.BAEKJOON, 1546, "평균", "Bronze I"),
        new Problem(Site.BAEKJOON, 8958, "OX퀴즈", "Bronze II"),
        new Problem(Site.BAEKJOON, 1152, "단어의 개수", "Bronze II"),
        new Problem(Site.BAEKJOON, 2675, "문자열 반복", "Bronze II"),
        new Problem(Site.BAEKJOON, 2908, "상수", "Bronze II"),
        new Problem(Site.BAEKJOON, 11654, "아스키 코드", "Bronze V")
    );
    private static final List<Problem> PROGRAMMERS = List.of(
        new Problem(Site.PROGRAMMERS, 12909, "올바른 괄호", "Lv.2"),
        new Problem(Site.PROGRAMMERS, 12906, "같은 숫자는 싫어", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 42840, "모의고사", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 42576, "완주하지 못한 선수", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 12901, "2016년", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 12903, "가운데 글자 가져오기", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 12916, "문자열 내 p와 y의 개수", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 12918, "문자열 다루기 기본", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 12912, "두 정수 사이의 합", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 42586, "기능개발", "Lv.2")
    );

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

    private record Problem(Site site, int id, String title, String level) {
        String url() {
            return site.baseUrl + id;
        }
    }

    private record Member(String account, String name) {}

    public static void main(String[] args) throws IOException, InterruptedException {
        ZonedDateTime now = ZonedDateTime.now(SEOUL);
        LocalDate day = now.toLocalTime().isBefore(PUBLICATION_TIME)
            ? now.toLocalDate().minusDays(1) : now.toLocalDate();
        if (day.isBefore(FIRST_DAY)) {
            day = FIRST_DAY;
        }
        update(day);
    }

    static void update(LocalDate day) throws IOException, InterruptedException {
        Problem problem = select(day);
        Path readme = Path.of("README.md");
        String original = Files.readString(readme);
        int start = original.indexOf(START);
        int end = original.indexOf(END);
        if (start < 0 || end < start) {
            throw new IllegalStateException("README의 오늘의 문제 표시 영역이 없습니다.");
        }

        String dateLine = "**" + day + " · 한국 시간**";
        String current = original.substring(start + START.length(), end);
        List<String> lines = current.lines().filter(line -> !line.isBlank()).toList();
        String problemLine = lines.size() >= 2 && lines.get(0).equals(dateLine)
            && lines.get(1).contains("](" + problem.url() + ")")
            ? lines.get(1) : formatProblem(problem, liveTitle(problem));
        String updated = original.substring(0, start + START.length())
            + "\n" + dateLine + "\n\n" + problemLine + "\n\n"
            + progress(problem) + "\n" + original.substring(end);
        if (!updated.equals(original)) {
            Files.writeString(readme, updated);
        }
    }

    private static Problem select(LocalDate day) {
        long offset = ChronoUnit.DAYS.between(FIRST_DAY, day);
        List<Problem> pool = offset % 2 == 0 ? BAEKJOON : PROGRAMMERS;
        return pool.get((int) ((offset / 2) % pool.size()));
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

    private static String formatProblem(Problem problem, String title) {
        String escaped = title.replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace("[", "&#91;").replace("]", "&#93;");
        return "🎯 [" + escaped + "](" + problem.url() + ") · "
            + problem.site().label + " " + problem.id() + " · " + problem.level();
    }

    private static String progress(Problem problem) throws IOException {
        var statuses = new ArrayList<String>();
        for (Member member : MEMBERS) {
            Optional<Path> solution = findSolution(member, problem);
            String status = solution.map(path -> " ✅ [풀이 보기](./" + relativeUrl(path) + ")")
                .orElse(" —");
            statuses.add("**" + member.name() + "**" + status);
        }
        return String.join(" · ", statuses);
    }

    private static String relativeUrl(Path path) {
        URI base = Path.of("").toAbsolutePath().toUri();
        return base.relativize(path.toAbsolutePath().toUri()).toASCIIString()
            .replace("(", "%28").replace(")", "%29");
    }

    private static Optional<Path> findSolution(Member member, Problem problem) throws IOException {
        Path root = Path.of(member.account());
        if (!Files.isDirectory(root)) {
            return Optional.empty();
        }
        Pattern problemFolder = Pattern.compile("^" + problem.id() + "(?:$|[. _-].*)");
        try (Stream<Path> paths = Files.walk(root)) {
            return paths.filter(Files::isRegularFile)
                .filter(path -> matchesSolution(root.relativize(path), problem, problemFolder))
                .sorted().findFirst();
        }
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
