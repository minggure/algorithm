import java.util.Scanner;

public class Main{
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] dice = new int[3];
        int same = 0;
        for(int i = 0; i < 3; i++){
            dice[i] = sc.nextInt();
        }
        if(dice[0] == dice[1] && dice[1] == dice[2]){
            System.out.println(10000 + dice[0] * 1000);
        }else if(dice[0] == dice[1] || dice[0] == dice[2] || dice[1] == dice[2]){
            if(dice[0] == dice[1] || dice[0] == dice[2]){
                same = dice[0];
            }
            else{
                same = dice[2];
            }
            System.out.println(1000 + same * 100);
        }
        else{
            int max = Math.max(dice[0], Math.max(dice[1], dice[2]));
            System.out.println(max * 100);
        }
        {

        }
    }


}
