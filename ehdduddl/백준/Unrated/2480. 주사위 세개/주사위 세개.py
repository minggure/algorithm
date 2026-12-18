a, b, c = map(int, input().split())
prize=0
same=0
if a==b==c:
    prize=10000+1000*a
elif a==b or b==c or a==c:
    if a==b or a==c:
        same=a
    else :
        same=b
    prize=1000 + 100 *same
elif a!=b and a!=c and b!=c:
    prize= max(a,b,c) *100 

print(prize)