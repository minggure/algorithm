import java.io.IOException;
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
    private static final LocalDate FIRST_DAY = LocalDate.of(2026, 12, 2);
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

        Map<Member, List<Path>> solutions = solutionFiles();
        String content;
        if (courseDay > COURSE_DAYS) {
            content = "**" + COURSE_DAYS + "일 과정 완료!** 이번 과정의 문제를 모두 공개했습니다.";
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
            content = missionCard(problem, dateLine, titleLine, solutions);
        }
        String updated = original.substring(0, start + START.length())
            + "\n" + content + "\n\n" + collapsed("지난 문제 보관함", archive(courseDay, solutions))
            + "\n" + original.substring(end);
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

    private static String escapeHtml(String text) {
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace("\"", "&quot;");
    }

    private static String problemLink(Problem problem, String title) {
        String escaped = escapeHtml(title).replace("[", "&#91;").replace("]", "&#93;");
        return "[" + escaped + "](" + problem.url() + ")";
    }

    private static String missionCard(Problem problem, String dateLine, String titleLine,
            Map<Member, List<Path>> solutions) {
        var rows = new ArrayList<String>();
        rows.add("<table>");
        rows.add("<tr><td colspan=\"2\"><picture>");
        rows.add("<source media=\"(max-width: 1120px)\" "
            + "srcset=\"https://raw.githubusercontent.com/minggure/algorithm/main/assets/daily-mission-mobile.png\">");
        rows.add("<img src=\"./assets/daily-mission-card.png\" alt=\"\">");
        rows.add("</picture></td></tr>");
        rows.add("<tr><td colspan=\"2\">");
        rows.add(dateLine);
        rows.add(titleLine);
        rows.add("<p>" + problem.site().label + " " + problem.id() + "번 · " + problem.level()
            + " · 자정(KST)에 갱신</p>");
        rows.add("</td></tr>");
        rows.add("<tr>");
        for (int index = 0; index < MEMBERS.size(); index++) {
            Member member = MEMBERS.get(index);
            String status = findSolution(member, problem, solutions)
                .map(path -> "<a href=\"./" + escapeHtml(relativeUrl(path)) + "\">✅ 풀이 보기</a>")
                .orElse("○ 풀이 대기");
            String language = index == 0 ? "Java" : "Python";
            rows.add("<td width=\"50%\"><strong>" + member.name() + "</strong> · " + language
                + "<br>" + status + "</td>");
        }
        rows.add("</tr>");
        rows.add("<tr><td colspan=\"2\"><details><summary>막혔을 때 힌트</summary>");
        rows.add("<p>" + escapeHtml(hint(problem)).replaceAll("`([^`]+)`", "<code>$1</code>") + "</p>");
        rows.add("</details></td></tr>");
        rows.add("</table>");
        return String.join("\n", rows);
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

    private static String hint(Problem problem) {
        return switch (problem.id()) {
            case 1000 -> "Java는 `Scanner.nextInt()`로 정수 두 개를 읽어보세요. Python은 `input().split()`으로 입력을 둘로 나누고 각각 정수로 바꿔보세요.";
            case 120802 -> "이미 함수에 들어온 두 수의 합을 `return`해보세요. Java와 Python 모두 별도로 입력을 읽을 필요가 없어요.";
            case 1001, 120803 -> "뺄셈에서는 순서가 중요해요. 첫 번째 수에서 두 번째 수를 빼보세요.";
            case 10998, 120804 -> "두 값을 곱하는 연산자는 Java와 Python 모두 `*`예요.";
            case 1008 -> "실수 나눗셈이 필요해요. Java는 피연산자 중 하나를 실수로 바꾸고, Python에서는 `/`를 써보세요.";
            case 120805 -> "몫의 소수점 이하는 버려요. 양의 정수끼리 Java의 `/`, Python의 `//`를 비교해보세요.";
            case 1330, 120807 -> "같음과 다름을 판단하는 비교식부터 써보세요. 결과값은 문제의 예에 맞춰 정하세요.";
            case 9498 -> "높은 점수 구간부터 조건을 검사하면 범위를 겹쳐 쓰지 않아도 돼요.";
            case 120830 -> "서비스 음료 수를 구한 뒤, 실제로 돈을 내는 음료 수를 계산해보세요.";
            case 2739 -> "1부터 9까지 돌면서 같은 수에 현재 반복 번호를 곱해보세요.";
            case 120831 -> "2부터 시작해 2씩 늘리면 짝수만 순서대로 만날 수 있어요.";
            case 8393 -> "합계를 0으로 시작해서 반복문에서 1부터 N까지 한 번씩 더해보세요.";
            case 120813 -> "1부터 2씩 증가시키거나, 각 수를 2로 나눈 나머지를 확인해보세요.";
            case 10807, 120583 -> "배열을 한 번 돌면서 찾는 값과 같을 때만 개수를 1 늘려보세요.";
            case 120817 -> "원소의 합을 개수로 나눠보세요. Java에서는 정수 나눗셈으로 소수점이 사라지지 않는지 확인하세요.";
            case 10818 -> "첫 번째 값을 최솟값과 최댓값으로 놓고, 나머지 수를 하나씩 비교해보세요.";
            case 2741 -> "1부터 N까지 차례대로 출력하되, 수가 많으니 여러 줄을 모아서 한 번에 출력해보세요.";
            case 120810 -> "나눗셈의 몫이 아니라 나머지를 구하는 연산자는 `%`예요.";
            case 25304 -> "각 물건의 가격과 개수를 곱하여 누적한 뒤 영수증 총액과 비교해보세요.";
            case 120829 -> "각도 90과 180은 구간과 따로 보는 값이에요. 먼저 경계값을 적어보세요.";
            case 10950, 11021 -> "맨 처음 읽은 개수만큼 두 수를 읽어요. 출력에 회차 번호가 필요한지도 확인해보세요.";
            case 120818 -> "높은 할인 기준부터 확인하고, 계산한 가격에서 소수점 이하를 어떻게 처리할지 살펴보세요.";
            case 120816 -> "정수 몫을 구한 뒤, 나머지가 있으면 피자가 한 판 더 필요해요.";
            case 2438, 2439 -> "한 줄에 들어갈 별과 공백의 개수를 현재 줄 번호로 나타내보세요.";
            case 120910 -> "한 시간이 지날 때마다 수가 두 배가 돼요. 정해진 횟수만큼 같은 연산을 반복해보세요.";
            case 120906, 11720 -> "숫자를 문자열로 보면 각 자리를 하나씩 읽어서 더할 수 있어요.";
            case 10952 -> "두 입력값이 모두 0인 줄을 만나면 더하기와 출력보다 먼저 반복을 끝내세요.";
            case 181950, 2675, 120825 -> "문자열 전체를 반복하는지, 각 문자를 따로 반복하는지 예시에서 먼저 확인해보세요.";
            case 11718 -> "몇 줄이 들어오는지 정해져 있지 않으니 입력이 끝날 때까지 한 줄씩 읽어보세요.";
            case 181949 -> "문자를 하나씩 읽으며 대문자인지 확인한 뒤 반대쪽 대소문자로 바꿔보세요.";
            case 11654 -> "문자 하나를 읽어 Java에서는 정수로 변환하고, Python에서는 `ord()`를 살펴보세요.";
            case 120908 -> "찾는 문자열이 다른 문자열 안에 들어 있는지 확인하는 기본 메서드나 연산자가 있어요.";
            case 2743 -> "문자열의 길이는 Java에서 `.length()`, Python에서 `len()`으로 구할 수 있어요.";
            case 120822, 120821 -> "마지막 원소부터 첫 원소까지 거꾸로 가져오는 방법을 생각해보세요.";
            case 27866 -> "문제가 세는 위치는 1부터, Java와 Python의 인덱스는 0부터 시작해요.";
            case 120826 -> "지울 문자를 발견하면 건너뛰고 나머지 문자만 결과에 붙여보세요.";
            case 9086 -> "문자열 길이가 1이어도 첫 문자와 끝 문자를 각각 출력해야 하는지 예시를 확인하세요.";
            case 120851 -> "문자를 하나씩 보면서 숫자일 때만 그 숫자 값을 합계에 더해보세요.";
            case 120904 -> "찾는 숫자의 첫 위치를 구해보세요. 문제에서 요구하는 위치 번호는 1부터 시작해요.";
            case 1152 -> "문자열 처음이나 끝의 공백을 정리한 뒤, 남은 내용이 비어 있는 경우도 확인해보세요.";
            case 120837 -> "공격력이 큰 개미부터 몫과 나머지를 계산해보세요.";
            case 10871 -> "입력값을 순서대로 보면서 기준값보다 작은 것만 출력해보세요.";
            case 5597 -> "제출한 번호를 표시한 뒤 1부터 30까지 다시 확인해보세요.";
            case 120814 -> "한 판에 일곱 조각이에요. 사람 수가 일곱의 배수가 아니면 어떻게 될까요?";
            case 3052 -> "나머지는 0부터 41까지예요. 나온 나머지만 표시하거나 집합에 넣어보세요.";
            case 120839 -> "가위, 바위, 보 각각을 이기는 값을 표처럼 적어둔 뒤 문자마다 바꿔보세요.";
            case 10811 -> "지정된 구간 양끝의 값을 맞바꾸고, 두 위치를 가운데로 좁혀보세요.";
            case 120809 -> "배열을 한 번 돌면서 각 값을 두 배로 만든 결과를 새 배열에 담아보세요.";
            case 1546 -> "먼저 최고 점수를 구하세요. 점수마다 계산할 때 정수 나눗셈에 주의하세요.";
            case 120854 -> "문자열 배열을 차례대로 보면서 각 문자열의 길이를 배열에 담아보세요.";
            case 2750, 2587, 25305 -> "정렬한 뒤 문제에서 필요한 값의 위치를 확인해보세요. 인덱스는 0부터 시작해요.";
            case 120886 -> "두 문자열을 각각 정렬하면 같은 문자로 구성됐는지 비교하기 쉬워요.";
            case 120897 -> "후보 수로 나눴을 때 나머지가 0인지 확인해보세요.";
            case 120850 -> "숫자인 문자만 모아서 정수로 바꾼 뒤 정렬해보세요.";
            case 11650 -> "x가 다르면 x로, x가 같으면 y로 비교하는 기준을 정해보세요.";
            case 120911 -> "먼저 모두 소문자로 통일하고 그다음에 정렬해보세요.";
            case 1181 -> "중복을 제거한 뒤 길이를 비교하고, 길이가 같을 때만 사전순으로 비교해보세요.";
            case 42748 -> "문제가 주는 구간은 1부터 시작해요. 구간을 복사하고 정렬한 뒤 k번째 값을 골라보세요.";
            case 10815, 14425 -> "찾을 때마다 전체를 훑지 않도록 미리 집합을 만들어보세요.";
            case 120888 -> "이미 본 문자인지 확인하되, 처음 등장한 순서는 유지해보세요.";
            case 1845 -> "종류 수를 세고, 가져갈 수 있는 마릿수와 비교해보세요.";
            case 10816, 42576, 120812 -> "같은 값이 여러 번 나올 수 있어요. 값마다 등장 횟수를 저장해보세요.";
            case 1764 -> "첫 목록을 집합에 담고 두 번째 목록의 이름이 포함되어 있는지 확인해보세요.";
            case 7785 -> "들어온 사람은 집합에 넣고 나간 사람은 빼보세요.";
            case 42578 -> "옷 종류마다 아무것도 선택하지 않는 경우를 포함해서 곱해보세요. 마지막에 제외해야 할 경우가 하나 있어요.";
            case 10828 -> "가장 최근에 넣은 값이 먼저 나와요. 비어 있을 때 각 명령의 결과도 확인하세요.";
            case 12906 -> "결과의 마지막 값과 지금 값을 비교해서 다를 때만 추가해보세요.";
            case 10773 -> "0을 만나면 가장 최근에 적은 수를 지워야 해요. 어느 쪽 끝에서 빼면 편할까요?";
            case 12909, 9012 -> "닫는 괄호가 나올 때 짝지을 여는 괄호가 있는지 확인하세요. 끝에서도 남은 괄호를 확인하세요.";
            case 12973 -> "스택 맨 위 문자와 지금 문자가 같으면 맨 위를 꺼내보세요.";
            case 10845 -> "먼저 들어온 값이 먼저 나와요. Java는 `ArrayDeque`, Python은 `collections.deque`를 살펴보세요.";
            case 120844 -> "오른쪽으로 돌리면 마지막 값 하나가 맨 앞으로 와요. 왼쪽은 어느 값이 이동할까요?";
            case 2164 -> "카드 맨 앞에서 하나를 버리고, 그다음 카드를 뒤로 옮기는 과정을 반복해보세요.";
            case 42586 -> "각 기능의 완료 일수를 먼저 계산하세요. 앞 기능이 끝날 때까지 이미 완료한 뒤 기능도 기다려요.";
            default -> throw new IllegalStateException("힌트가 없는 문제: " + problem.id());
        };
    }

    static int[] dungeonCredits() throws IOException {
        int published = (int) Math.min(COURSE_DAYS,
            Math.max(1, ChronoUnit.DAYS.between(FIRST_DAY, LocalDate.now(SEOUL)) + 1));
        var solutions = solutionFiles();
        int[] credits = new int[MEMBERS.size() + 1];
        var warmup = new Problem(Site.BAEKJOON, 2557, "Hello World", "Bronze V");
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
