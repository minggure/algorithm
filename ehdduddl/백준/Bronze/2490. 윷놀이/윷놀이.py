for i in range(3):
    total = sum(map(int, input().split()))

    if total == 0:
        print("D")
    elif total == 1:
        print("C")
    elif total == 2:
        print("B")
    elif total == 3:
        print("A")
    elif total == 4:
        print("E")