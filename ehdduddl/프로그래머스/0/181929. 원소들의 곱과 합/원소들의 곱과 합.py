def solution(num_list):
    star=1
    sum=0
    one=1
    zero=0
    for n in num_list:
        star *= n
        sum += n

    if star < sum ** 2:
        return one
    else: 
        return zero