// 정보처리기사 실기 대비 C·Python 코드 문제 (추가분). 기출 유형을 참고해 새로 작성한 문제예요.
// answers[0]은 실제로 컴파일·실행해서 확인한 출력이에요.

const OUTPUT = '다음 프로그램의 실행 결과를 쓰시오.';

export const CODE_C_PYTHON = [
  // ---------------- C ----------------
  {
    id: 'c2-double-pointer', lang: 'C', topic: 'C · 이중 포인터', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
void change(int **pp, int *q) {
    *pp = q;
    **pp += 10;
}
int main() {
    int a = 1, b = 2;
    int *p = &a;
    change(&p, &b);
    printf("%d %d %d\n", a, b, *p);
    return 0;
}`,
    answers: ['1 12 12'],
    explain: '*pp = q로 main의 p 자체가 b를 가리키도록 바뀌고, **pp += 10은 b를 12로 만들어요. a는 그대로 1이에요.',
  },
  {
    id: 'c2-array-of-pointers', lang: 'C', topic: 'C · 포인터 배열', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    char *s[] = {"KOREA", "JAPAN", "CHINA"};
    printf("%c%c%c\n", *s[1], *(s[2] + 2), s[0][4]);
    return 0;
}`,
    answers: ['JIA'],
    explain: '*s[1]은 "JAPAN"의 첫 글자 J, *(s[2]+2)는 "CHINA"의 인덱스 2인 I, s[0][4]는 "KOREA"의 A예요.',
  },
  {
    id: 'c2-pointer-2d', lang: 'C', topic: 'C · 2차원 배열 포인터', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[3][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
    int (*p)[4] = a;
    printf("%d %d %d\n", *(*(p + 1) + 2), **(p + 2), *(p[0] + 3));
    return 0;
}`,
    answers: ['7 9 4'],
    explain: 'p + 1은 행 단위(int 4개)로 이동해요. *(*(p+1)+2)는 a[1][2] = 7, **(p+2)는 a[2][0] = 9, *(p[0]+3)은 a[0][3] = 4예요.',
  },
  {
    id: 'c2-struct-pointer', lang: 'C', topic: 'C · 구조체 포인터', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
struct st {
    char name[10];
    int score;
};
int main() {
    struct st s[3] = {{"Kim", 80}, {"Lee", 95}, {"Park", 70}};
    struct st *p = s;
    p++;
    p->score += 5;
    printf("%s %d %d\n", (p + 1)->name, p->score, s[1].score - s[0].score);
    return 0;
}`,
    answers: ['Park 100 20'],
    explain: 'p++로 p는 s[1]을 가리켜요. s[1].score가 100이 되고, (p+1)은 s[2]라서 Park, 100 - 80 = 20이에요.',
  },
  {
    id: 'c2-linked-list', lang: 'C', topic: 'C · 연결 리스트', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
#include <stddef.h>
struct node {
    int v;
    struct node *next;
};
int main() {
    struct node n1 = {1, NULL}, n2 = {2, NULL}, n3 = {3, NULL}, n4 = {4, NULL};
    n1.next = &n3;
    n3.next = &n2;
    n2.next = &n4;
    struct node *p = &n1;
    int sum = 0;
    while (p != NULL) {
        sum = sum * 10 + p->v;
        p = p->next;
    }
    printf("%d\n", sum);
    return 0;
}`,
    answers: ['1324'],
    explain: '선언 순서가 아니라 next 연결 순서 n1 → n3 → n2 → n4로 방문해요. 그래서 1, 3, 2, 4가 이어져 1324예요.',
  },
  {
    id: 'c2-swap-value-ref', lang: 'C', topic: 'C · 값 전달과 주소 전달', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
void swap1(int a, int b) { int t = a; a = b; b = t; }
void swap2(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int main() {
    int x = 3, y = 7;
    swap1(x, y);
    printf("%d%d ", x, y);
    swap2(&x, &y);
    printf("%d%d\n", x, y);
    return 0;
}`,
    answers: ['37 73'],
    explain: 'swap1은 값의 복사본만 바꾸므로 원본은 그대로 37이고, swap2는 주소로 원본을 바꾸므로 73이 돼요.',
  },
  {
    id: 'c2-static-local', lang: 'C', topic: 'C · static 지역 변수', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int f() {
    static int s = 0;
    int a = 0;
    s += 2;
    a += 2;
    return s + a;
}
int main() {
    int t = 0;
    for (int i = 0; i < 3; i++)
        t += f();
    printf("%d\n", t);
    return 0;
}`,
    answers: ['18'],
    explain: 's는 static이라 2, 4, 6으로 누적되고 a는 매번 0에서 시작해 2예요. 4 + 6 + 8 = 18이에요.',
  },
  {
    id: 'c2-global-shadow', lang: 'C', topic: 'C · 전역 변수와 가려짐', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int x = 10;
void add() { x += 5; }
int get() { return x; }
int main() {
    int x = 1;
    add();
    {
        int x = 100;
        x++;
        add();
    }
    x += 2;
    printf("%d %d\n", x, get());
    return 0;
}`,
    answers: ['3 20'],
    explain: 'main의 x는 지역 변수라 1 + 2 = 3이고, add()는 항상 전역 x를 바꿔서 10 + 5 + 5 = 20이에요.',
  },
  {
    id: 'c2-recursion-fib-count', lang: 'C', topic: 'C · 재귀 호출 횟수', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int cnt = 0;
int fib(int n) {
    cnt++;
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}
int main() {
    int r = fib(6);
    printf("%d %d\n", r, cnt);
    return 0;
}`,
    answers: ['8 25'],
    explain: 'fib(6) = 8이에요. 호출 횟수 C(n) = 1 + C(n-1) + C(n-2), C(0) = C(1) = 1이라 C(6) = 25예요.',
  },
  {
    id: 'c2-recursion-binary', lang: 'C', topic: 'C · 재귀 출력 순서', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
void f(int n) {
    if (n == 0) return;
    f(n / 2);
    printf("%d", n % 2);
}
int main() {
    f(13);
    printf("\n");
    return 0;
}`,
    answers: ['1101'],
    explain: '재귀 호출이 끝난 뒤에 출력하므로 나머지가 역순으로 찍혀 13의 2진수 1101이 돼요.',
  },
  {
    id: 'c2-strcpy-strcat', lang: 'C', topic: 'C · strcpy와 strcat', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
#include <string.h>
int main() {
    char a[20] = "Hello";
    char b[20] = "World";
    strcpy(a + 2, b + 3);
    strcat(a, "xy");
    printf("%s %d\n", a, (int)strlen(a));
    return 0;
}`,
    answers: ['Heldxy 6'],
    explain: 'a + 2 위치부터 "ld"를 복사하면 a는 "Held"가 되고, "xy"를 이어 붙여 "Heldxy"(길이 6)이에요.',
  },
  {
    id: 'c2-strcmp', lang: 'C', topic: 'C · strcmp', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
#include <string.h>
int main() {
    char *a = "apple", *b = "apply", *c = "app";
    int r1 = strcmp(a, b) < 0;
    int r2 = strcmp(a, c) < 0;
    int r3 = strcmp(b, "apply") == 0;
    printf("%d%d%d\n", r1, r2, r3);
    return 0;
}`,
    answers: ['101'],
    explain: '"apple"은 e < y라서 "apply"보다 작아 1, "apple"은 "app"보다 길어서 크므로 0, 같은 문자열은 0을 반환해 1이에요.',
  },
  {
    id: 'c2-char-arith', lang: 'C', topic: 'C · 문자 연산', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    char s[] = "abcde";
    for (int i = 0; s[i]; i++)
        s[i] = s[i] - 'a' + 'A' + i;
    printf("%s\n", s);
    return 0;
}`,
    answers: ['ACEGI'],
    explain: '대문자로 바꾼 뒤 인덱스만큼 더해요. A+0, B+1, C+2, D+3, E+4 → ACEGI예요.',
  },
  {
    id: 'c2-caesar', lang: 'C', topic: 'C · 문자 순환 이동', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    char s[] = "XYZab";
    for (int i = 0; s[i]; i++) {
        if (s[i] >= 'A' && s[i] <= 'Z')
            s[i] = (s[i] - 'A' + 3) % 26 + 'A';
        else
            s[i] = s[i] - 32;
    }
    printf("%s\n", s);
    return 0;
}`,
    answers: ['ABCAB'],
    explain: '대문자는 3칸 밀면서 % 26으로 Z 다음이 A로 돌아가 ABC가 되고, 소문자는 32를 빼서 대문자 AB가 돼요.',
  },
  {
    id: 'c2-bit-ops', lang: 'C', topic: 'C · 비트 연산', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a = 12, b = 10;
    printf("%d %d %d %d\n", a & b, a | b, a ^ b, ~a);
    return 0;
}`,
    answers: ['8 14 6 -13'],
    explain: '1100 & 1010 = 1000(8), | = 1110(14), ^ = 0110(6)이고, ~a는 -(a+1) = -13이에요.',
  },
  {
    id: 'c2-shift', lang: 'C', topic: 'C · 시프트 연산', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int x = 5;
    printf("%d %d %d\n", x << 3, 100 >> 3, (x << 2) >> 1);
    return 0;
}`,
    answers: ['40 12 10'],
    explain: '<< n은 2^n을 곱하고 >> n은 2^n으로 나눈 몫이에요. 5 × 8 = 40, 100 / 8 = 12, 5 × 4 / 2 = 10이에요.',
  },
  {
    id: 'c2-bit-count', lang: 'C', topic: 'C · 비트 세기', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int n = 44, cnt = 0;
    int m = n & (n - 1);
    while (n) {
        cnt += n & 1;
        n >>= 1;
    }
    printf("%d %d\n", cnt, m);
    return 0;
}`,
    answers: ['3 40'],
    explain: '44 = 101100(2)이라 1의 개수는 3이에요. n & (n-1)은 가장 낮은 1비트를 지워 101000(2) = 40이에요.',
  },
  {
    id: 'c2-ternary', lang: 'C', topic: 'C · 삼항 연산자', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a = 5, b = 9, c = 7;
    int m = a > b ? (a > c ? a : c) : (b > c ? b : c);
    int n = a < b ? a < c ? a : c : b < c ? b : c;
    printf("%d %d\n", m, n);
    return 0;
}`,
    answers: ['9 5'],
    explain: '첫 식은 세 수 중 최댓값 9, 두 번째 식은 중첩 삼항으로 최솟값 5를 구해요.',
  },
  {
    id: 'c2-switch-fallthrough', lang: 'C', topic: 'C · switch fall-through', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int sum = 0;
    for (int i = 1; i <= 4; i++) {
        switch (i) {
            case 1: sum += 1;
            case 2: sum += 10; break;
            case 3: sum += 100;
            default: sum += 1000;
        }
    }
    printf("%d\n", sum);
    return 0;
}`,
    answers: ['2121'],
    explain: 'break가 없으면 아래 case까지 실행돼요. i=1 → 11, i=2 → 10, i=3 → 1100, i=4 → 1000으로 합은 2121이에요.',
  },
  {
    id: 'c2-do-while', lang: 'C', topic: 'C · do-while', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int i = 10, cnt = 0;
    do {
        cnt++;
        i -= 3;
    } while (i > 10);
    printf("%d %d\n", cnt, i);
    return 0;
}`,
    answers: ['1 7'],
    explain: 'do-while은 조건과 상관없이 본문을 최소 한 번 실행해요. 한 번 돌고 i = 7이라 조건이 거짓이 돼요.',
  },
  {
    id: 'c2-break-continue', lang: 'C', topic: 'C · break와 continue', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int sum = 0;
    for (int i = 1; i <= 20; i++) {
        if (i % 3 == 0) continue;
        if (i > 10) break;
        sum += i;
    }
    printf("%d\n", sum);
    return 0;
}`,
    answers: ['37'],
    explain: '3의 배수는 건너뛰고 i = 11에서 break해요. 1+2+4+5+7+8+10 = 37이에요.',
  },
  {
    id: 'c2-int-div-mod', lang: 'C', topic: 'C · 정수 나눗셈과 나머지', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a = 17, b = 5;
    printf("%d %d %d %d\n", a / b, a % b, -a / b, -a % b);
    return 0;
}`,
    answers: ['3 2 -3 -2'],
    explain: 'C의 정수 나눗셈은 0 쪽으로 버려서 -17 / 5 = -3이고, 나머지는 피제수의 부호를 따라 -2예요.',
  },
  {
    id: 'c2-selection-sort', lang: 'C', topic: 'C · 선택 정렬', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[] = {5, 3, 8, 1, 9, 2};
    int n = 6;
    for (int i = 0; i < 2; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[m]) m = j;
        int t = a[i]; a[i] = a[m]; a[m] = t;
    }
    for (int i = 0; i < n; i++) printf("%d", a[i]);
    printf("\n");
    return 0;
}`,
    answers: ['128593'],
    explain: '선택 정렬 2회전만 수행해요. 1회전: 1과 5 교환 → 1 3 8 5 9 2, 2회전: 2와 3 교환 → 1 2 8 5 9 3이에요.',
  },
  {
    id: 'c2-insertion-sort', lang: 'C', topic: 'C · 삽입 정렬', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[] = {4, 1, 3, 5, 2};
    int cnt = 0;
    for (int i = 1; i < 5; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
            cnt++;
        }
        a[j + 1] = key;
    }
    for (int i = 0; i < 5; i++) printf("%d", a[i]);
    printf(" %d\n", cnt);
    return 0;
}`,
    answers: ['12345 5'],
    explain: '삽입 정렬의 이동 횟수는 역순 쌍의 개수와 같아요. (4,1) (4,3) (4,2) (3,2) (5,2) → 5번이에요.',
  },
  {
    id: 'c2-bubble-flag', lang: 'C', topic: 'C · 버블 정렬 조기 종료', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[] = {2, 1, 3, 4, 5};
    int pass = 0, swaps = 0;
    for (int i = 0; i < 4; i++) {
        int sw = 0;
        pass++;
        for (int j = 0; j < 4 - i; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                sw = 1;
                swaps++;
            }
        }
        if (!sw) break;
    }
    printf("%d %d\n", pass, swaps);
    return 0;
}`,
    answers: ['2 1'],
    explain: '1회전에서 2와 1을 한 번 교환하고, 2회전에서 교환이 없어 break해요. 회전 수 2, 교환 수 1이에요.',
  },
  {
    id: 'c2-binary-search', lang: 'C', topic: 'C · 이진 탐색', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    int lo = 0, hi = 9, key = 23, cnt = 0, mid = -1;
    while (lo <= hi) {
        mid = (lo + hi) / 2;
        cnt++;
        if (a[mid] == key) break;
        else if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    printf("%d %d\n", mid, cnt);
    return 0;
}`,
    answers: ['5 3'],
    explain: 'mid = 4(16) → lo = 5, mid = 7(56) → hi = 6, mid = 5(23)에서 찾아요. 인덱스 5, 비교 3번이에요.',
  },
  {
    id: 'c2-2d-diagonal', lang: 'C', topic: 'C · 2차원 배열 대각선', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[4][4], k = 1, s = 0;
    for (int i = 0; i < 4; i++)
        for (int j = 0; j < 4; j++)
            a[i][j] = k++;
    for (int i = 0; i < 4; i++)
        s += a[i][i] + a[i][3 - i];
    printf("%d\n", s);
    return 0;
}`,
    answers: ['68'],
    explain: '주대각선 1+6+11+16 = 34, 반대 대각선 4+7+10+13 = 34로 합은 68이에요.',
  },
  {
    id: 'c2-2d-snake', lang: 'C', topic: 'C · 2차원 배열 지그재그', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    for (int i = 0; i < 3; i++)
        for (int j = 0; j < 3; j++)
            printf("%d", i % 2 == 0 ? a[i][j] : a[i][2 - j]);
    printf("\n");
    return 0;
}`,
    answers: ['123654789'],
    explain: '짝수 행은 왼쪽→오른쪽, 홀수 행은 오른쪽→왼쪽으로 읽어요. 그래서 가운데 행이 654로 뒤집혀요.',
  },
  {
    id: 'c2-pointer-increment', lang: 'C', topic: 'C · *p++와 (*p)++', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[] = {10, 20, 30};
    int *p = a;
    int x = *p++;
    int y = (*p)++;
    int z = *++p;
    printf("%d %d %d %d\n", x, y, z, a[1]);
    return 0;
}`,
    answers: ['10 20 30 21'],
    explain: '*p++는 값을 읽고 포인터를 옮기고, (*p)++는 가리키는 값을 1 증가시켜요(a[1] = 21). *++p는 먼저 옮기고 읽어 30이에요.',
  },
  {
    id: 'c2-pointer-string', lang: 'C', topic: 'C · 문자열 포인터', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    char *p = "PROGRAM";
    printf("%s ", p + 3);
    printf("%c%c\n", *(p + 1), p[6] - 1);
    return 0;
}`,
    answers: ['GRAM RL'],
    explain: 'p + 3부터 %s로 출력하면 "GRAM", *(p+1)은 R, p[6]은 M이고 1을 빼면 L이에요.',
  },
  {
    id: 'c2-array-param', lang: 'C', topic: 'C · 배열 매개변수', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
void f(int arr[], int n) {
    for (int i = 0; i < n; i++)
        arr[i] *= 2;
    n = 0;
}
int main() {
    int a[] = {1, 2, 3};
    int n = 3;
    f(a, n);
    printf("%d %d\n", a[0] + a[1] + a[2], n);
    return 0;
}`,
    answers: ['12 3'],
    explain: '배열은 시작 주소가 전달되어 원본이 2, 4, 6으로 바뀌지만, n은 값 복사라 main의 n은 3 그대로예요.',
  },
  {
    id: 'c2-sizeof', lang: 'C', topic: 'C · sizeof와 strlen', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
#include <string.h>
int main() {
    char s[] = "hello";
    int a[10];
    printf("%d %d %d\n", (int)sizeof(s), (int)strlen(s), (int)(sizeof(a) / sizeof(a[0])));
    return 0;
}`,
    answers: ['6 5 10'],
    explain: 'sizeof(s)는 널 문자까지 포함해 6, strlen은 널 문자 전까지 5예요. sizeof(a)/sizeof(a[0])는 원소 개수 10이에요.',
  },
  {
    id: 'c2-struct-max', lang: 'C', topic: 'C · 구조체 배열', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
struct emp {
    char name[8];
    int pay;
};
int main() {
    struct emp e[] = {{"A", 300}, {"B", 450}, {"C", 380}, {"D", 450}};
    int idx = 0;
    for (int i = 1; i < 4; i++)
        if (e[i].pay > e[idx].pay) idx = i;
    printf("%s %d\n", e[idx].name, e[idx].pay);
    return 0;
}`,
    answers: ['B 450'],
    explain: '비교가 >라서 같은 값(D의 450)이 나와도 갱신되지 않아요. 먼저 나온 B가 남아요.',
  },
  {
    id: 'c2-two-pointer-swap', lang: 'C', topic: 'C · 포인터로 문자 교환', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
#include <string.h>
int main() {
    char s[] = "ABCDEF";
    char *p = s, *q = s + strlen(s) - 1;
    while (p < q) {
        char t = *p;
        *p = *q;
        *q = t;
        p += 2;
        q -= 2;
    }
    printf("%s\n", s);
    return 0;
}`,
    answers: ['FBDCEA'],
    explain: '(0,5) 교환 → FBCDEA, (2,3) 교환 → FBDCEA, 그다음 p = 4, q = 1이라 종료해요.',
  },
  {
    id: 'c2-prefix-postfix', lang: 'C', topic: 'C · 전위/후위 증감', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a = 5;
    int b = a++;
    int c = ++a;
    int d = a-- - 2;
    printf("%d %d %d %d\n", a, b, c, d);
    return 0;
}`,
    answers: ['6 5 7 5'],
    explain: 'b = 5(a → 6), c = 7(a → 7), d = 7 - 2 = 5 후 a → 6이에요.',
  },
  {
    id: 'c2-short-circuit', lang: 'C', topic: 'C · 단락 평가', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a = 0, b = 0;
    if (a++ > 0 && b++ > 0) { }
    if (a++ > 0 || b++ > 0) { }
    printf("%d %d\n", a, b);
    return 0;
}`,
    answers: ['2 0'],
    explain: '첫 if는 0 > 0이 거짓이라 &&의 오른쪽을 건너뛰고, 둘째 if는 1 > 0이 참이라 ||의 오른쪽을 건너뛰어요. b는 한 번도 증가하지 않아요.',
  },
  {
    id: 'c2-macro', lang: 'C', topic: 'C · 매크로 치환', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
#define SQ(x) x * x
#define MAX(a, b) ((a) > (b) ? (a) : (b))
int main() {
    printf("%d %d\n", SQ(2 + 3), MAX(3, 7) * 2);
    return 0;
}`,
    answers: ['11 14'],
    explain: 'SQ(2 + 3)은 괄호 없이 2 + 3 * 2 + 3 = 11로 치환돼요. MAX는 괄호로 감싸서 7 * 2 = 14예요.',
  },
  {
    id: 'c2-function-pointer', lang: 'C', topic: 'C · 함수 포인터 배열', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }
int main() {
    int (*fp[3])(int, int) = {add, sub, mul};
    int r = 2;
    for (int i = 0; i < 3; i++)
        r = fp[i](r, 3);
    printf("%d\n", r);
    return 0;
}`,
    answers: ['6'],
    explain: '2 + 3 = 5, 5 - 3 = 2, 2 × 3 = 6 순서로 함수가 호출돼요.',
  },
  {
    id: 'c2-hanoi', lang: 'C', topic: 'C · 하노이 탑 재귀', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int cnt = 0;
char f4, t4;
void hanoi(int n, char from, char to, char via) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to);
    cnt++;
    if (cnt == 4) { f4 = from; t4 = to; }
    hanoi(n - 1, via, to, from);
}
int main() {
    hanoi(3, 'A', 'C', 'B');
    printf("%d %c%c\n", cnt, f4, t4);
    return 0;
}`,
    answers: ['7 AC'],
    explain: '원판 n개의 이동 횟수는 2^n - 1 = 7이에요. 4번째 이동은 가장 큰 원판을 A에서 C로 옮기는 단계예요.',
  },
  {
    id: 'c2-struct-by-value', lang: 'C', topic: 'C · 구조체 값 전달', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
struct pt {
    int x, y;
};
void f1(struct pt a) { a.x = 100; }
void f2(struct pt *a) { a->y = 200; }
int main() {
    struct pt s = {1, 2};
    f1(s);
    f2(&s);
    printf("%d %d\n", s.x, s.y);
    return 0;
}`,
    answers: ['1 200'],
    explain: '구조체를 값으로 넘기면 복사본이 바뀌어 x는 그대로 1이고, 포인터로 넘긴 f2만 원본 y를 200으로 바꿔요.',
  },

  // ---------------- Python ----------------
  {
    id: 'p2-list-slicing', lang: 'Python', topic: 'Python · 리스트 슬라이싱', prompt: OUTPUT,
    code: String.raw`a = [10, 20, 30, 40, 50, 60]
print(a[1:5:2], a[::-2], a[-2:])`,
    answers: ['[20, 40] [60, 40, 20] [50, 60]'],
    explain: 'a[1:5:2]는 인덱스 1, 3, a[::-2]는 끝에서부터 두 칸씩, a[-2:]는 마지막 두 원소예요.',
  },
  {
    id: 'p2-list-alias', lang: 'Python', topic: 'Python · 리스트 참조와 복사', prompt: OUTPUT,
    code: String.raw`a = [1, 2, 3]
b = a
c = a[:]
b.append(4)
c.append(5)
print(len(a), len(b), len(c), a is b, a == c)`,
    answers: ['4 4 4 True False'],
    explain: 'b = a는 같은 객체를 가리켜서 a도 [1, 2, 3, 4]가 되고, c는 슬라이싱 복사본이라 [1, 2, 3, 5]로 따로 바뀌어요.',
  },
  {
    id: 'p2-mutable-default', lang: 'Python', topic: 'Python · 가변 기본 인자', prompt: OUTPUT,
    code: String.raw`def add(x, lst=[]):
    lst.append(x)
    return lst

add(1)
add(2)
print(add(3), add(4, []))`,
    answers: ['[1, 2, 3] [4]'],
    explain: '기본값 리스트는 함수 정의 시 한 번만 만들어져 호출마다 공유돼요. 새 리스트를 넘긴 add(4, [])만 [4]예요.',
  },
  {
    id: 'p2-set-ops', lang: 'Python', topic: 'Python · 집합 연산', prompt: OUTPUT,
    code: String.raw`a = {1, 2, 3, 4}
b = {3, 4, 5}
print(sorted(a - b), sorted(a ^ b), len(a | b))`,
    answers: ['[1, 2] [1, 2, 5] 5'],
    explain: '차집합은 {1, 2}, 대칭차집합(^)은 한쪽에만 있는 {1, 2, 5}, 합집합은 {1, 2, 3, 4, 5}로 5개예요.',
  },
  {
    id: 'p2-dict-get', lang: 'Python', topic: 'Python · 딕셔너리 get', prompt: OUTPUT,
    code: String.raw`d = {'a': 1, 'b': 2}
d['c'] = d.get('a', 0) + d.get('z', 10)
d['a'] += 5
print(sum(d.values()), len(d))`,
    answers: ['19 3'],
    explain: "get은 키가 없으면 기본값을 돌려줘서 d['c'] = 1 + 10 = 11이에요. a는 6이 되어 6 + 2 + 11 = 19예요.",
  },
  {
    id: 'p2-dict-count', lang: 'Python', topic: 'Python · 딕셔너리로 개수 세기', prompt: OUTPUT,
    code: String.raw`s = "banana"
cnt = {}
for ch in s:
    cnt[ch] = cnt.get(ch, 0) + 1
print(''.join(k + str(v) for k, v in cnt.items()))`,
    answers: ['b1a3n2'],
    explain: '딕셔너리는 처음 넣은 순서(b, a, n)를 유지해요. b 1번, a 3번, n 2번이에요.',
  },
  {
    id: 'p2-comprehension', lang: 'Python', topic: 'Python · 리스트 컴프리헨션', prompt: OUTPUT,
    code: String.raw`a = [x * x for x in range(1, 10) if x % 3 == 1]
print(a)`,
    answers: ['[1, 16, 49]'],
    explain: '1~9 중 3으로 나눈 나머지가 1인 1, 4, 7만 골라 제곱해요.',
  },
  {
    id: 'p2-split-join', lang: 'Python', topic: 'Python · split과 join', prompt: OUTPUT,
    code: String.raw`s = "a-b-c-d"
parts = s.split('-', 2)
print(len(parts), '+'.join(parts))`,
    answers: ['3 a+b+c-d'],
    explain: "split('-', 2)는 최대 2번만 나눠서 ['a', 'b', 'c-d']가 돼요.",
  },
  {
    id: 'p2-string-methods', lang: 'Python', topic: 'Python · replace와 find', prompt: OUTPUT,
    code: String.raw`s = "abcabcabc"
print(s.replace("abc", "x", 2), s.count("bc"), s.find("ca"), s.rfind("a"))`,
    answers: ['xxabc 3 2 6'],
    explain: 'replace의 세 번째 인자는 바꿀 최대 횟수라 앞의 두 개만 x가 돼요. "ca"는 인덱스 2에서 처음 나오고, 마지막 a는 인덱스 6이에요.',
  },
  {
    id: 'p2-format', lang: 'Python', topic: 'Python · 문자열 포맷', prompt: OUTPUT,
    code: String.raw`a, b = 7, 3
print("{0}{1}{0}".format(a, b), f"{a / b:.2f}", "%03d" % a)`,
    answers: ['737 2.33 007'],
    explain: '{0}{1}{0}은 인덱스대로 7, 3, 7을 넣고, :.2f는 소수 둘째 자리, %03d는 3자리로 0을 채워요.',
  },
  {
    id: 'p2-string-slicing', lang: 'Python', topic: 'Python · 문자열 슬라이싱', prompt: OUTPUT,
    code: String.raw`s = "INFORMATION"
print(s[2:6], s[-4:], s[::3])`,
    answers: ['FORM TION IOAO'],
    explain: 's[2:6]은 인덱스 2~5, s[-4:]는 마지막 네 글자, s[::3]은 인덱스 0, 3, 6, 9의 I, O, A, O예요.',
  },
  {
    id: 'p2-inherit-super', lang: 'Python', topic: 'Python · 상속과 super', prompt: OUTPUT,
    code: String.raw`class A:
    def __init__(self):
        self.x = 1
    def f(self):
        return self.x * 10

class B(A):
    def __init__(self):
        super().__init__()
        self.x += 2
    def f(self):
        return super().f() + 1

print(B().f(), A().f())`,
    answers: ['31 10'],
    explain: 'B의 x는 1 + 2 = 3이고, super().f()가 self.x * 10 = 30을 돌려줘 31이에요. A()는 x = 1이라 10이에요.',
  },
  {
    id: 'p2-class-variable', lang: 'Python', topic: 'Python · 클래스 변수와 인스턴스 변수', prompt: OUTPUT,
    code: String.raw`class C:
    count = 0
    def __init__(self):
        C.count += 1
        self.count = 100

a = C()
b = C()
c = C()
print(C.count, a.count)`,
    answers: ['3 100'],
    explain: 'C.count는 클래스 변수로 3번 증가해 3이고, self.count는 인스턴스 변수가 새로 생겨 클래스 변수를 가려요.',
  },
  {
    id: 'p2-override', lang: 'Python', topic: 'Python · 오버라이딩', prompt: OUTPUT,
    code: String.raw`class Animal:
    def sound(self):
        return "Hm"
    def speak(self):
        return self.sound() * 2

class Dog(Animal):
    def sound(self):
        return "Wo"

print(Dog().speak(), Animal().speak())`,
    answers: ['WoWo HmHm'],
    explain: 'speak 안의 self.sound()는 실제 객체의 메서드를 호출해요. Dog 객체면 오버라이딩된 "Wo"가 쓰여요.',
  },
  {
    id: 'p2-closure', lang: 'Python', topic: 'Python · 클로저와 nonlocal', prompt: OUTPUT,
    code: String.raw`def outer():
    cnt = 0
    def inner():
        nonlocal cnt
        cnt += 2
        return cnt
    return inner

f = outer()
g = outer()
f()
f()
print(f(), g())`,
    answers: ['6 2'],
    explain: 'outer()를 호출할 때마다 독립된 cnt가 생겨요. f는 세 번째 호출이라 6, g는 첫 호출이라 2예요.',
  },
  {
    id: 'p2-map-filter', lang: 'Python', topic: 'Python · map과 filter', prompt: OUTPUT,
    code: String.raw`a = [1, 2, 3, 4, 5, 6]
r = list(map(lambda x: x * 2, filter(lambda x: x % 2, a)))
print(r, sum(r))`,
    answers: ['[2, 6, 10] 18'],
    explain: 'x % 2가 1(참)인 홀수 1, 3, 5만 남기고 2배 해서 [2, 6, 10], 합은 18이에요.',
  },
  {
    id: 'p2-lambda-late-binding', lang: 'Python', topic: 'Python · 람다와 늦은 바인딩', prompt: OUTPUT,
    code: String.raw`fs = [lambda x: x + i for i in range(3)]
print([f(10) for f in fs])`,
    answers: ['[12, 12, 12]'],
    explain: '람다는 i의 값을 저장하지 않고 호출 시점에 i를 찾아요. 그때 i는 마지막 값 2라서 모두 12예요.',
  },
  {
    id: 'p2-generator', lang: 'Python', topic: 'Python · 제너레이터', prompt: OUTPUT,
    code: String.raw`def gen(n):
    for i in range(n):
        if i % 2 == 0:
            yield i * i

g = gen(7)
next(g)
print(list(g))`,
    answers: ['[4, 16, 36]'],
    explain: '제너레이터는 0, 4, 16, 36을 차례로 내놓는데, next(g)로 0을 이미 꺼냈으니 나머지만 남아요.',
  },
  {
    id: 'p2-try-finally', lang: 'Python', topic: 'Python · try/except/finally', prompt: OUTPUT,
    code: String.raw`def f(x):
    try:
        return 10 // x
    except ZeroDivisionError:
        return -1
    finally:
        print("F", end="")

print(f(3), f(0))`,
    answers: ['FF3 -1'],
    explain: 'print의 인자 f(3), f(0)이 먼저 평가되면서 finally가 F를 두 번 찍고, 그다음 3 -1이 출력돼요.',
  },
  {
    id: 'p2-range-edge', lang: 'Python', topic: 'Python · range 경계', prompt: OUTPUT,
    code: String.raw`print(len(range(10, 0, -3)), list(range(5, 5)), sum(range(1, 10, 4)))`,
    answers: ['4 [] 15'],
    explain: 'range(10, 0, -3)은 10, 7, 4, 1로 4개, range(5, 5)는 비어 있고, range(1, 10, 4)는 1 + 5 + 9 = 15예요.',
  },
  {
    id: 'p2-tuple', lang: 'Python', topic: 'Python · 튜플과 언패킹', prompt: OUTPUT,
    code: String.raw`t = (1, 2, 3)
a, *b = t
t2 = t + (4,)
print(b, len(t2), (5) * 2, (5,) * 2)`,
    answers: ['[2, 3] 4 10 (5, 5)'],
    explain: '*b는 나머지를 리스트로 받아요. (5)는 그냥 정수 5라 10이고, (5,)는 원소 하나인 튜플이라 (5, 5)예요.',
  },
  {
    id: 'p2-floor-div', lang: 'Python', topic: 'Python · 나눗셈과 거듭제곱', prompt: OUTPUT,
    code: String.raw`print(-7 // 2, -7 % 2, 7 // -2, int(-7 / 2), 2 ** 3 ** 2)`,
    answers: ['-4 1 -4 -3 512'],
    explain: '//는 내림이라 -3.5 → -4, %는 나누는 수의 부호를 따라 1이에요. int()는 0 쪽으로 버려 -3, **는 오른쪽부터 계산해 2^9 = 512예요.',
  },
  {
    id: 'p2-sort-key', lang: 'Python', topic: 'Python · 정렬 key', prompt: OUTPUT,
    code: String.raw`words = ["pear", "fig", "apple", "kiwi"]
print(' '.join(sorted(words, key=lambda w: (len(w), w))), max(words, key=len))`,
    answers: ['fig kiwi pear apple apple'],
    explain: '길이 순으로 정렬하고, 길이가 같은 kiwi와 pear는 사전순이에요. max(key=len)은 가장 긴 apple이에요.',
  },
  {
    id: 'p2-list-methods', lang: 'Python', topic: 'Python · 리스트 메서드', prompt: OUTPUT,
    code: String.raw`a = [3, 1, 4, 1, 5]
a.insert(1, 9)
a.remove(1)
x = a.pop()
a.extend([7, 8])
print(a, x)`,
    answers: ['[3, 9, 4, 1, 7, 8] 5'],
    explain: 'insert 후 [3, 9, 1, 4, 1, 5], remove는 첫 번째 1만 지우고, pop()은 마지막 5를 꺼내요.',
  },
  {
    id: 'p2-2d-list-trap', lang: 'Python', topic: 'Python · 2차원 리스트 복제 함정', prompt: OUTPUT,
    code: String.raw`a = [[0] * 3] * 2
a[0][1] = 5
b = [[0] * 3 for _ in range(2)]
b[0][1] = 5
print(a[1][1], b[1][1])`,
    answers: ['5 0'],
    explain: '[[0] * 3] * 2는 같은 행 리스트를 두 번 참조해서 a[0]을 바꾸면 a[1]도 바뀌어요. 컴프리헨션은 행을 따로 만들어요.',
  },
];
