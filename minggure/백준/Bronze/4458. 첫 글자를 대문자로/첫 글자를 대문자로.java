import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int N = Integer.parseInt(sc.nextLine());
        
        for(int i = 0; i < N; i++){
            String sentence = sc.nextLine();
            String upsentence = Character.toUpperCase(sentence.charAt(0))+ sentence.substring(1);

            System.out.println(upsentence);
        }
    }
}