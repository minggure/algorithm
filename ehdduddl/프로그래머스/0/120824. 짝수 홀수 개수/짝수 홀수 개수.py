def solution(num_list):
    num2_list=[]
    for num in num_list:
        num2_list.append(num%2)
    
    zza=num2_list.count(0)
    hol=num2_list.count(1)
    
    
    
    answer = [zza, hol]
    return answer