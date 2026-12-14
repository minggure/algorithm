import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int N = sc.nextInt();
        int num = 0;
        int result = 1;
        int save = 0;
        for(int i = 0; i < N; i++){
            save = num + result;
            num = result;
            result =  save;

        }
        System.out.println(num);

    }
}
