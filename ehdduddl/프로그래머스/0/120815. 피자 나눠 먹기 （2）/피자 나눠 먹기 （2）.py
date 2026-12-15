def solution(n):
    pizza=1
    nam=0
    while True :
        nam=(6*pizza)%n
        if nam==0:
            break    
        else :
            pizza+=1
    return pizza
        