def solution(n):
    answer = 0
    ans=0
    cal=1

    while cal *(answer+1) <=n:
        cal= cal *(answer+1)
        answer+=1
    return answer