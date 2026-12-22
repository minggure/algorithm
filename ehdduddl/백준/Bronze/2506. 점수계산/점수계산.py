import sys

input = sys.stdin.readline

n = int(input().strip())
scores = list(map(int, input().split()))

bonus = 0
total = 0

for s in scores:
    if s == 1:
        bonus += 1
        total += bonus
    else:
        bonus = 0

print(total)