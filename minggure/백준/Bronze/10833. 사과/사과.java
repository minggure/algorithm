import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int sum = 0;
        int N = sc.nextInt();
        for(int i = 0; i < N; i++){
            int std = sc.nextInt();
            int apple = sc.nextInt();
            sum += apple % std;
        }
        System.out.println(sum);

    }
}