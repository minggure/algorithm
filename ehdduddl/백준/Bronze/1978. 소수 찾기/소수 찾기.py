n = int(input())
numbers = list(map(int, input().split()))
count = 0

for num in numbers:
    if num > 1: 
        prime = True
        for i in range(2, int(num ** 0.5) + 1):  # 제곱근까지만 나눠지는지 확인
            if num % i == 0:
                prime = False
                break
        if prime:
            count += 1

print(count)