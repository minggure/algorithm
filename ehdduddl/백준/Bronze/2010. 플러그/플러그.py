import sys
input = sys.stdin.readline
read= int(input())
com=0
sum=0
while read>=1:
    if read>1:
        com=int(input())-1
        sum+=com
    else:
        com=int(input())
        sum+=com
    read=read-1
print(sum)