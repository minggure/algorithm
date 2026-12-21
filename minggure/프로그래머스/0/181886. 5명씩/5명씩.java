
class Solution {
    public String[] solution(String[] names) {
        String[] answer = new String[(names.length + 4) / 5];
        answer[0] = names[0];
        for(int i = 0; i < names.length; i += 5){
            if(i % 5 == 0){
                answer[i/5] = names[i];
            }

        }
        return answer;
    }
}
