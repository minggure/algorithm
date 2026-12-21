def solution(names):
    size=5
    groups = [names[i : i + size] for i in range(0, len(names), size)]
    first_name = [group[0] for group in groups]
    return first_name