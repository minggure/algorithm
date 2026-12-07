import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int N =  sc.nextInt();
        int result = 1;
        for(int i = 1; i <= N; i++){
            int slot = sc.nextInt();
            result = result - 1 + slot;
        }
        System.out.println(result);
    }
}