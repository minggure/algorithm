import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        String input = sc.nextLine();
        String[] names = input.split("-");
        String answer = "";

        for (int i = 0; i < names.length; i++) {
            char firstLetter = names[i].charAt(0);
            answer += firstLetter;
        }

        System.out.println(answer);
    }
}