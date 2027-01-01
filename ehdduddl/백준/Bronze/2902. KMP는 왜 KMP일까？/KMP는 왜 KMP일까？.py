name= input()
dname=name.split("-") #하이픈 기준 나누기
first = [word[0] for word in dname]   # 모든 단어의 첫 글자 가져오기
initial="".join(first).upper() #대문자 바꾸고 합치기    파이썬에서 join()은 단독 함수가 아니라 문자열 메서드, 요소들을 어떤 문자로 이어 붙일지 "" 필요
print(initial)