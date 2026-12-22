import java.util.Scanner;

public class Main{
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int N = sc.nextInt();
        int score = 1;
        int total = 0;
        int num = 0;
        for(int i = 0; i < N; i++){
            num = sc.nextInt();
            if(num == 1){
                total += score;
                score++;
            }else{
                score = 1;
            }


        }
        System.out.println(total);
    }


}