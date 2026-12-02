import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import javax.imageio.ImageIO;

class DungeonGame {
    private static final List<String> ACCOUNTS = List.of("minggure", "ehdduddl");
    private static final List<String> NAMES = List.of("민규 · Java", "동영 · Python");
    private static final Pattern COMMAND = Pattern.compile("game/turns/(minggure|ehdduddl)/([1-9][0-9]?)\\-([a-z]+)-[a-z0-9]{8,24}\\.txt");
    private static final String START = "<!-- dungeon:start -->";
    private static final String END = "<!-- dungeon:end -->";
    private static final Path JOURNAL = Path.of("game/journal.tsv");
    private static final Path ART = Path.of("assets/dungeon.png");

    record Move(String label, String next, String item, int signal, String result) {}
    record Room(String title, String text, String art, Map<String, Move> moves) {}
    record Request(String ref, int player, int turn, String choice) {}
    record Entry(Request request, Outcome outcome) {}

    enum Outcome {
        ACCEPTED("선택 반영"), FINISHED("이미 탈출 완료"), STALE("지난 차례의 선택"),
        ORDER("상대방 차례"), INVALID("이 장면에서 고를 수 없는 행동"),
        SIGNAL("동기화 신호 부족"), EMPTY("행동권 부족");

        final String label;
        Outcome(String label) { this.label = label; }
    }

    static class Expedition {
        String room = "airlock";
        int turn = 1;
        final int[] spent = new int[2];
        final Set<String> items = new HashSet<>();
        final List<Entry> entries = new ArrayList<>();
        final Set<String> seen = new HashSet<>();

        int active() { return (turn - 1) % 2; }

        void add(Entry entry, Map<String, Room> rooms) {
            entries.add(entry);
            Request request = entry.request();
            seen.add(request.ref());
            if (entry.outcome() == Outcome.ACCEPTED) {
                Move move = rooms.get(room).moves().get(request.choice());
                if (!move.item().equals("-")) {
                    items.add(move.item());
                }
                room = move.next();
                spent[request.player()]++;
                turn++;
            }
        }

        Outcome assess(Request request, int[] credits, Map<String, Room> rooms) {
            if (room.equals("finish")) return Outcome.FINISHED;
            if (request.turn() != turn) return Outcome.STALE;
            if (request.player() != active()) return Outcome.ORDER;
            Move move = rooms.get(room).moves().get(request.choice());
            if (move == null) return Outcome.INVALID;
            if (move.signal() > credits[2]) return Outcome.SIGNAL;
            if (spent[active()] >= credits[active()]) return Outcome.EMPTY;
            return Outcome.ACCEPTED;
        }
    }

    public static void main(String[] args) throws IOException {
        String repository = System.getenv().getOrDefault("GITHUB_REPOSITORY", "minggure/algorithm");
        Map<String, Room> rooms = loadRooms();
        Expedition game = loadJournal(rooms);
        int[] credits = DailyProblem.dungeonCredits();
        if (args.length == 1) {
            var requests = Files.readAllLines(Path.of(args[0])).stream()
                .map(DungeonGame::parseRequest).filter(java.util.Objects::nonNull)
                .toList();
            var newLines = new ArrayList<String>();
            for (Request request : requests) {
                if (!game.seen.contains(request.ref())) {
                    Outcome result = game.assess(request, credits, rooms);
                    game.add(new Entry(request, result), rooms);
                    newLines.add(String.join("\t", request.ref(),
                        Integer.toString(request.player()), Integer.toString(request.turn()),
                        request.choice(), result.name()));
                }
            }
            if (!newLines.isEmpty()) {
                Files.write(JOURNAL, newLines, StandardCharsets.UTF_8,
                    java.nio.file.StandardOpenOption.APPEND);
            }
        }

        Room room = rooms.get(game.room);
        draw(room.art(), game.active());
        Files.writeString(Path.of("game/state.json"), stateJson(game, rooms, credits));
        Path readme = Path.of("README.md");
        String original = Files.readString(readme);
        int start = original.indexOf(START);
        int end = original.indexOf(END);
        if (start < 0 || end < start) throw new IllegalStateException("Missing dungeon markers");
        String rendered = original.substring(0, start + START.length())
            + "\n" + render(game, rooms, credits, repository) + "\n" + original.substring(end);
        if (!rendered.equals(original)) Files.writeString(readme, rendered);
    }

    private static Map<String, Room> loadRooms() throws IOException {
        var rooms = new LinkedHashMap<String, Room>();
        for (String line : Files.readAllLines(Path.of("game/rooms.tsv"))) {
            String[] fields = line.split("\\|", -1);
            if (fields.length == 4) {
                rooms.put(fields[0], new Room(fields[1], fields[2], fields[3], new LinkedHashMap<>()));
            } else if (fields.length == 7) {
                rooms.get(fields[0]).moves().put(fields[1],
                    new Move(fields[2], fields[3], fields[4], Integer.parseInt(fields[5]), fields[6]));
            } else {
                throw new IllegalStateException("Invalid room data: " + line);
            }
        }
        for (Room room : rooms.values()) {
            for (Move move : room.moves().values()) {
                if (!rooms.containsKey(move.next())) throw new IllegalStateException("Unknown room: " + move.next());
            }
        }
        return rooms;
    }

    private static Expedition loadJournal(Map<String, Room> rooms) throws IOException {
        Expedition game = new Expedition();
        for (String row : Files.readAllLines(JOURNAL)) {
            String[] fields = row.split("\t");
            var request = new Request(fields[0], Integer.parseInt(fields[1]),
                Integer.parseInt(fields[2]), fields[3]);
            game.add(new Entry(request, Outcome.valueOf(fields[4])), rooms);
        }
        return game;
    }

    private static Request parseRequest(String line) {
        String[] fields = line.split("\t", 3);
        if (fields.length != 3 || !fields[0].matches("[0-9a-f]{40}")) return null;
        int player = ACCOUNTS.indexOf(fields[1]);
        var command = COMMAND.matcher(fields[2]);
        if (player < 0 || !command.matches() || !command.group(1).equals(fields[1])) return null;
        return new Request(fields[0], player, Integer.parseInt(command.group(2)), command.group(3));
    }

    private static String render(Expedition game, Map<String, Room> rooms, int[] credits, String repository) {
        Room room = rooms.get(game.room);
        String base = "https://github.com/" + repository;
        var lines = new ArrayList<String>();
        lines.add("![실험실 도트 장면](./assets/dungeon.png?v=" + game.turn + ")");
        lines.add("");
        lines.add("### " + room.title());
        lines.add("");
        lines.add(room.text());
        lines.add("");
        int first = Math.max(0, credits[0] - game.spent[0]);
        int second = Math.max(0, credits[1] - game.spent[1]);
        lines.add("| 전민규 행동권 | 최동영 행동권 | 동기화 신호 |");
        lines.add("| :---: | :---: | :---: |");
        lines.add("| **" + first + "개** | **" + second + "개** | **" + credits[2] + "개** |");
        lines.add("");
        if (game.room.equals("finish")) {
            lines.add("**엔딩 · " + ending(game.items) + "**");
        } else {
            lines.add("**" + game.turn + "번째 차례 · " + NAMES.get(game.active()) + "**");
            if ((game.active() == 0 ? first : second) == 0) {
                lines.add("");
                lines.add("오늘의 문제나 지난 문제를 하나 풀어 행동권을 얻으세요.");
            }
            lines.add("");
            lines.add("[🎮 플레이 화면 열기](https://minggure.github.io/algorithm/game/)");

        }
        if (!game.entries.isEmpty()) {
            lines.add("");
            lines.add("<details>");
            lines.add("<summary>탐험 기록</summary>");
            lines.add("");
            String former = "airlock";
            for (Entry entry : game.entries) {
                Request request = entry.request();
                String result = entry.outcome().label;
                if (entry.outcome() == Outcome.ACCEPTED) {
                    Move move = rooms.get(former).moves().get(request.choice());
                    result = move.result();
                    former = move.next();
                }
                boolean legacy = request.ref().matches("[0-9]+");
                String label = legacy ? "#" + request.ref() : request.ref().substring(0, 7);
                lines.add("- [" + label + "](" + base + (legacy ? "/issues/" : "/commit/") + request.ref() + ") "
                    + NAMES.get(request.player()) + " · " + result);
            }
            lines.add("");
            lines.add("</details>");
        }
        return String.join("\n", lines);
    }

    private static String stateJson(Expedition game, Map<String, Room> rooms, int[] credits) {
        Room current = rooms.get(game.room);
        var choices = new ArrayList<String>();
        for (var item : current.moves().entrySet()) {
            Move move = item.getValue();
            choices.add("{\"id\":" + json(item.getKey()) + ",\"label\":" + json(move.label())
                + ",\"signal\":" + move.signal() + "}");
        }
        var history = new ArrayList<String>();
        String former = "airlock";
        for (Entry entry : game.entries) {
            Request request = entry.request();
            String description = entry.outcome().label;
            if (entry.outcome() == Outcome.ACCEPTED) {
                Move move = rooms.get(former).moves().get(request.choice());
                description = move.result();
                former = move.next();
            }
            history.add("{\"ref\":" + json(request.ref()) + ",\"player\":" + request.player()
                + ",\"accepted\":" + (entry.outcome() == Outcome.ACCEPTED) + ",\"text\":" + json(description) + "}");
        }
        return "{\"turn\":" + game.turn + ",\"active\":" + game.active()
            + ",\"room\":" + json(game.room) + ",\"art\":" + json(current.art())
            + ",\"title\":" + json(current.title()) + ",\"description\":" + json(current.text())
            + ",\"credits\":[" + Math.max(0, credits[0] - game.spent[0]) + "," + Math.max(0, credits[1] - game.spent[1])
            + "],\"signal\":" + credits[2] + ",\"choices\":[" + String.join(",", choices) + "]"
            + ",\"history\":[" + String.join(",", history) + "],\"ending\":"
            + (game.room.equals("finish") ? json(ending(game.items)) : "null") + "}\n";
    }

    private static String json(String value) {
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"")
            .replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t") + "\"";
    }

    private static String ending(Set<String> items) {
        if (items.contains("broadcast") && items.contains("light")) return "등대 · 구조팀이 두 불빛을 따라 돌아왔습니다.";
        if (items.contains("map") && items.contains("safety")) return "길잡이 · 다음 탐험대에 지도와 대피로 안내를 남겼습니다.";
        if (items.contains("battery") && items.contains("light")) return "마지막 불빛 · 처음 챙긴 배터리가 옥상의 두 불빛을 계속 밝혔습니다.";
        if (items.contains("friend")) return "동행 · 슬라임이 두 사람보다 먼저 구조선의 자리를 잡았습니다.";
        if (items.contains("archive")) return "기록 보관자 · 유실된 연구를 지상으로 가져왔습니다.";
        return "구조 완료 · 로봇이 첫 번째 생존 보고서를 보냈습니다.";
    }

    private static void draw(String scene, int active) throws IOException {
        var image = new BufferedImage(480, 192, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        try {
            g.scale(4, 4);
            String accent = switch (scene) {
                case "bridge" -> "#ef9275";
                case "vents", "nursery" -> "#79deb2";
                case "archive", "vault" -> "#e9b471";
                case "exit", "finish" -> "#9ad7f6";
                default -> "#9b82e9";
            };
            fill(g, "#131326", 0, 0, 120, 48);
            fill(g, "#202039", 3, 3, 114, 42);
            for (int column = 6; column < 114; column += 12) {
                fill(g, "#292945", column, 5, 1, 36);
                fill(g, "#272744", column, 36, 10, 2);
            }
            fill(g, "#373653", 4, 39, 112, 3);
            fill(g, "#171729", 9, 8, 29, 25);
            fill(g, "#363653", 10, 9, 27, 1);
            fill(g, accent, 12, 12, 7, 1);
            fill(g, accent, 23, 12, 4, 1);
            if (scene.equals("lift")) {
                fill(g, "#65558d", 32, 30, 8, 8);
                fill(g, "#e8d8ff", 33, 27, 6, 8);
                fill(g, "#a88aed", 34, 25, 4, 3);
                fill(g, "#82d9b2", 35, 30, 2, 2);
            }
            sceneProp(g, scene, accent);
            String light = active == 0 ? "#b094ff" : "#7eeab4";
            fill(g, "#121222", 49, 34, 23, 2);
            fill(g, "#161525", 54, 20, 13, 14);
            fill(g, "#e4d6ff", 56, 22, 9, 11);
            fill(g, light, 57, 24, 7, 4);
            fill(g, "#22203b", 59, 25, 2, 2);
            fill(g, "#22203b", 62, 25, 2, 2);
            fill(g, light, 56, 32, 3, 2);
            fill(g, light, 62, 32, 3, 2);
        } finally {
            g.dispose();
        }
        ImageIO.write(image, "png", ART.toFile());
    }

    private static void sceneProp(Graphics2D g, String scene, String accent) {
        fill(g, "#101020", 79, 8, 29, 29);
        fill(g, "#474663", 80, 9, 27, 2);
        switch (scene) {
            case "bridge" -> {
                fill(g, accent, 81, 24, 24, 2);
                fill(g, accent, 84, 20, 2, 12);
                fill(g, accent, 100, 20, 2, 12);
            }
            case "vents" -> {
                for (int row = 14; row <= 30; row += 4) fill(g, accent, 84, row, 19, 2);
            }
            case "nursery" -> {
                fill(g, accent, 86, 24, 15, 7);
                fill(g, accent, 89, 21, 9, 3);
                fill(g, "#171729", 89, 26, 2, 2);
                fill(g, "#171729", 96, 26, 2, 2);
            }
            case "archive" -> {
                for (int row = 14; row <= 31; row += 6) {
                    fill(g, "#595774", 83, row, 21, 4);
                    fill(g, accent, 85, row + 1, 3, 2);
                }
            }
            case "relay" -> {
                fill(g, "#a78bfa", 84, 18, 7, 7);
                fill(g, "#73deb3", 96, 18, 7, 7);
                fill(g, "#656481", 87, 26, 13, 2);
            }
            case "workshop" -> {
                fill(g, accent, 84, 25, 19, 3);
                fill(g, "#c4b1f3", 86, 18, 4, 5);
                fill(g, "#c4b1f3", 94, 15, 7, 8);
            }
            case "generator" -> {
                fill(g, "#656481", 84, 14, 20, 19);
                fill(g, "#f0c680", 92, 17, 4, 6);
                fill(g, "#f0c680", 89, 22, 8, 3);
                fill(g, "#f0c680", 90, 24, 4, 6);
            }
            case "vault" -> {
                fill(g, "#695c63", 83, 12, 21, 22);
                fill(g, accent, 87, 16, 13, 13);
                fill(g, "#29243a", 90, 19, 7, 7);
                fill(g, accent, 93, 20, 1, 5);
                fill(g, accent, 91, 22, 5, 1);
            }
            case "exit" -> {
                fill(g, "#434d74", 82, 12, 23, 22);
                fill(g, accent, 82, 28, 23, 3);
                fill(g, "#f8d091", 96, 18, 4, 4);
            }
            case "finish" -> {
                fill(g, "#554874", 81, 12, 25, 22);
                fill(g, "#d888a4", 81, 23, 25, 5);
                fill(g, "#f6bc86", 89, 18, 9, 9);
                fill(g, "#373e64", 81, 29, 25, 5);
                fill(g, accent, 85, 14, 2, 1);
                fill(g, accent, 101, 16, 2, 1);
            }
            default -> {
                fill(g, "#494868", 84, 13, 19, 20);
                fill(g, accent, 88, 17, 11, 7);
                fill(g, "#1b1b32", 88, 27, 11, 3);
            }
        }
    }

    private static void fill(Graphics2D g, String color, int x, int y, int w, int h) {
        g.setColor(Color.decode(color));
        g.fillRect(x, y, w, h);
    }
}
