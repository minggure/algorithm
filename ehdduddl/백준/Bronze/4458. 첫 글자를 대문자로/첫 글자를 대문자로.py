N= int(input())
i=0
while i<N:
    sentence=input()
    sentence=sentence[0].upper() + sentence[1:]
    print(sentence)
    i+=1