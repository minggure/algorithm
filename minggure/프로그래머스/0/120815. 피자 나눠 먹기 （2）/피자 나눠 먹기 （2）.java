class Solution {
    public int solution(int n) {
        int answer = 1;
        int slice = 6;
    
        while(slice % n != 0){
            answer++;
            slice += 6;
        }
        return answer;
    }
}