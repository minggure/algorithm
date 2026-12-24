import java.util.Scanner;

public class Main{
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int N,M = 0;
        int result = 0;
        int min = 0;
        M = sc.nextInt();
        N = sc.nextInt();
        for(int i = M; i <= N; i++) {
            if(Math.sqrt(i) % 1 == 0){
                result += i;
                if(min == 0){
                    min = i;
                }
            }
        }
        if(min == 0){
            System.out.println(-1);
        }else{
            System.out.println(result);
            System.out.println(min);
        }



    }


}