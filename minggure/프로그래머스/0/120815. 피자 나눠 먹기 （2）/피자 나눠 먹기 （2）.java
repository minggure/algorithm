class Solution {
    public int solution(int n) {
        int answer = 1;
        int num = 6;
        while(num % n != 0){
            
                answer++;
                num += 6;
        }
        return answer;
    }
}