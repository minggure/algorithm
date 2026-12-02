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
        new Problem(Site.BAEKJOON, 1000, "A+B", "Bronze V"),
        new Problem(Site.BAEKJOON, 1001, "A-B", "Bronze V"),
        new Problem(Site.BAEKJOON, 10998, "A×B", "Bronze V"),
        new Problem(Site.BAEKJOON, 1008, "A/B", "Bronze V"),
        new Problem(Site.BAEKJOON, 1330, "두 수 비교하기", "Bronze V"),
        new Problem(Site.BAEKJOON, 9498, "시험 성적", "Bronze V"),
        new Problem(Site.BAEKJOON, 2739, "구구단", "Bronze V"),
        new Problem(Site.BAEKJOON, 8393, "합", "Bronze V"),
        new Problem(Site.BAEKJOON, 10807, "개수 세기", "Bronze V"),
        new Problem(Site.BAEKJOON, 10818, "최소, 최대", "Bronze III"),

        // 반복문과 문자열 입문
        new Problem(Site.BAEKJOON, 2741, "N 찍기", "Bronze V"),
        new Problem(Site.BAEKJOON, 25304, "영수증", "Bronze IV"),
        new Problem(Site.BAEKJOON, 10950, "A+B - 3", "Bronze V"),
        new Problem(Site.BAEKJOON, 11021, "A+B - 7", "Bronze V"),
        new Problem(Site.BAEKJOON, 2438, "별 찍기 - 1", "Bronze V"),
        new Problem(Site.BAEKJOON, 2439, "별 찍기 - 2", "Bronze IV"),
        new Problem(Site.BAEKJOON, 10952, "A+B - 5", "Bronze V"),
        new Problem(Site.BAEKJOON, 11718, "그대로 출력하기", "Bronze V"),

        // 문자열과 배열
        new Problem(Site.BAEKJOON, 11654, "아스키 코드", "Bronze V"),
        new Problem(Site.BAEKJOON, 2743, "단어 길이 재기", "Bronze V"),
        new Problem(Site.BAEKJOON, 27866, "문자와 문자열", "Bronze V"),
        new Problem(Site.BAEKJOON, 9086, "문자열", "Bronze V"),
        new Problem(Site.BAEKJOON, 11720, "숫자의 합", "Bronze IV"),
        new Problem(Site.BAEKJOON, 2675, "문자열 반복", "Bronze II"),
        new Problem(Site.BAEKJOON, 1152, "단어의 개수", "Bronze II"),
        new Problem(Site.BAEKJOON, 10871, "X보다 작은 수", "Bronze V"),
        new Problem(Site.BAEKJOON, 5597, "과제 안 내신 분..?", "Bronze III"),
        new Problem(Site.BAEKJOON, 3052, "나머지", "Bronze II"),
        new Problem(Site.BAEKJOON, 10811, "바구니 뒤집기", "Bronze II"),
        new Problem(Site.BAEKJOON, 1546, "평균", "Bronze I"),

        // 정렬과 해시
        new Problem(Site.BAEKJOON, 2750, "수 정렬하기", "Bronze II"),
        new Problem(Site.BAEKJOON, 2587, "대표값2", "Bronze II"),
        new Problem(Site.BAEKJOON, 25305, "커트라인", "Bronze II"),
        new Problem(Site.BAEKJOON, 11650, "좌표 정렬하기", "Silver V"),
        new Problem(Site.BAEKJOON, 1181, "단어 정렬", "Silver V"),
        new Problem(Site.BAEKJOON, 10815, "숫자 카드", "Silver V"),
        new Problem(Site.BAEKJOON, 14425, "문자열 집합", "Silver IV"),
        new Problem(Site.BAEKJOON, 10816, "숫자 카드 2", "Silver IV"),
        new Problem(Site.BAEKJOON, 1764, "듣보잡", "Silver IV"),
        new Problem(Site.BAEKJOON, 7785, "회사에 있는 사람", "Silver V"),

        // 스택과 큐
        new Problem(Site.BAEKJOON, 10828, "스택", "Silver IV"),
        new Problem(Site.BAEKJOON, 10773, "제로", "Silver IV"),
        new Problem(Site.BAEKJOON, 9012, "괄호", "Silver IV"),
        new Problem(Site.BAEKJOON, 10845, "큐", "Silver IV"),
        new Problem(Site.BAEKJOON, 2164, "카드2", "Silver IV")
    );
    private static final List<Problem> PROGRAMMERS = List.of(
        new Problem(Site.PROGRAMMERS, 120802, "두 수의 합 구하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120803, "두 수의 차 구하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120804, "두 수의 곱 구하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120805, "몫 구하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120807, "숫자 비교하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120830, "양꼬치", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120831, "짝수의 합", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120813, "짝수는 싫어요", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120583, "중복된 숫자 개수", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120817, "배열의 평균값", "Lv.0"),

        // 반복문과 문자열 입문
        new Problem(Site.PROGRAMMERS, 120810, "나머지 구하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120829, "각도기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120818, "옷가게 할인 받기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120816, "피자 나눠 먹기 (3)", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120910, "세균 증식", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120906, "자릿수 더하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 181950, "문자열 반복해서 출력하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 181949, "대소문자 바꿔서 출력하기", "Lv.0"),

        // 문자열과 배열
        new Problem(Site.PROGRAMMERS, 120908, "문자열안에 문자열", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120822, "뒤집힌 문자열", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120826, "특정 문자 제거하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120825, "문자 반복 출력하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120851, "숨어있는 숫자의 덧셈 (1)", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120904, "숫자 찾기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120837, "개미 군단", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120821, "배열 뒤집기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120814, "피자 나눠 먹기 (1)", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120839, "가위 바위 보", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120809, "배열 두 배 만들기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120854, "배열 원소의 길이", "Lv.0"),

        // 정렬과 해시
        new Problem(Site.PROGRAMMERS, 120886, "A로 B 만들기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120897, "약수 구하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120850, "문자열 정렬하기 (1)", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 120911, "문자열 정렬하기 (2)", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 42748, "K번째수", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 120888, "중복된 문자 제거", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 1845, "폰켓몬", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 42576, "완주하지 못한 선수", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 120812, "최빈값 구하기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 42578, "의상", "Lv.2"),

        // 스택과 큐
        new Problem(Site.PROGRAMMERS, 12906, "같은 숫자는 싫어", "Lv.1"),
        new Problem(Site.PROGRAMMERS, 12909, "올바른 괄호", "Lv.2"),
        new Problem(Site.PROGRAMMERS, 12973, "짝지어 제거하기", "Lv.2"),
        new Problem(Site.PROGRAMMERS, 120844, "배열 회전시키기", "Lv.0"),
        new Problem(Site.PROGRAMMERS, 42586, "기능개발", "Lv.2")
    );

    private static final int COURSE_DAYS = BAEKJOON.size() + PROGRAMMERS.size();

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
        int courseDay = Math.toIntExact(ChronoUnit.DAYS.between(FIRST_DAY, day)) + 1;
        Path readme = Path.of("README.md");
        String original = Files.readString(readme);
        int start = original.indexOf(START);
        int end = original.indexOf(END);
        if (start < 0 || end < start) {
            throw new IllegalStateException("README의 오늘의 문제 표시 영역이 없습니다.");
        }

        String content;
        if (courseDay > COURSE_DAYS) {
            content = "**" + COURSE_DAYS + "일 과정 완료!** 이번 과정의 문제를 모두 공개했습니다.";
        } else {
            Problem problem = select(courseDay);
            String dateLine = "**" + day + " · 한국 시간 · " + courseDay + "/" + COURSE_DAYS + "일차**";
            String current = original.substring(start + START.length(), end);
            List<String> lines = current.lines().filter(line -> !line.isBlank()).toList();
            String problemLine = lines.size() >= 2 && lines.get(0).equals(dateLine)
                && lines.get(1).contains("](" + problem.url() + ")")
                ? lines.get(1) : formatProblem(problem, liveTitle(problem));
            content = dateLine + "\n\n" + problemLine + "\n\n" + progress(problem);
        }
        String updated = original.substring(0, start + START.length())
            + "\n" + content + "\n" + original.substring(end);
        if (!updated.equals(original)) {
            Files.writeString(readme, updated);
        }
    }

    private static Problem select(int courseDay) {
        int index = courseDay - 1;
        List<Problem> pool = index % 2 == 0 ? BAEKJOON : PROGRAMMERS;
        return pool.get(index / 2);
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
