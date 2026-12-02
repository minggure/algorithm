N=int(input()) 
ans=N
while N >1:
    ans= ans *(N-1)
    N-=1
if N==0:
    ans=1
print(ans)
