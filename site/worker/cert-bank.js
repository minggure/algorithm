// 정보처리기사 실기 대비 하루 한 문제. 기출 유형을 참고해 새로 작성한 문제예요.
// code·SQL 문제의 answers[0]은 실제로 실행해서 확인한 결과예요.
// answers는 채점용 인정 답안 목록이에요. 공백·대소문자·문장부호는 무시하고 비교해요.

import { CODE_C_PYTHON } from './cert-bank-c-python.js';
import { CODE_JAVA_SQL } from './cert-bank-java-sql.js';
import { THEORY_MORE } from './cert-bank-theory.js';

const OUTPUT = '다음 프로그램의 실행 결과를 쓰시오.';
const SQL_OUTPUT = '다음 SQL을 실행했을 때의 결과를 쓰시오.';

const STUDENT_TABLE = String.raw`[STUDENT]
ID | NAME   | DEPT   | SCORE
---+--------+--------+------
 1 | 김철수 | 컴퓨터 |  85
 2 | 이영희 | 전자   |  92
 3 | 박민수 | 컴퓨터 |  78
 4 | 최지우 | 전자   |  64
 5 | 정우성 | 컴퓨터 |  95`;

const DEPT_TABLE = String.raw`[DEPT]
DNAME  | BUILDING
-------+---------
컴퓨터 | A동
전자   | B동
기계   | C동`;

const STUDENT_SETUP = `CREATE TABLE STUDENT (ID INTEGER, NAME TEXT, DEPT TEXT, SCORE INTEGER);
INSERT INTO STUDENT VALUES (1,'김철수','컴퓨터',85),(2,'이영희','전자',92),(3,'박민수','컴퓨터',78),(4,'최지우','전자',64),(5,'정우성','컴퓨터',95);
CREATE TABLE DEPT (DNAME TEXT, BUILDING TEXT);
INSERT INTO DEPT VALUES ('컴퓨터','A동'),('전자','B동'),('기계','C동');`;

const code = [
  {
    id: 'c-pointer-step', lang: 'C', topic: 'C · 포인터 연산', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[] = {3, 8, 2, 7, 5};
    int *p = a;
    int sum = 0;
    for (int i = 0; i < 5; i += 2) {
        sum += *(p + i);
    }
    printf("%d", sum);
    return 0;
}`,
    answers: ['10'],
    explain: 'p + i는 i번째 원소를 가리켜요. i = 0, 2, 4일 때 3 + 2 + 5 = 10이에요.',
  },
  {
    id: 'j-field-hiding', lang: 'Java', topic: 'Java · 업캐스팅과 필드', prompt: OUTPUT,
    code: String.raw`class A {
    int x = 10;
    int get() { return x; }
}
class B extends A {
    int x = 20;
    int get() { return x; }
}
public class Main {
    public static void main(String[] args) {
        A obj = new B();
        System.out.println(obj.x + obj.get());
    }
}`,
    answers: ['30'],
    explain: '필드는 참조 변수의 타입(A)을 따라 obj.x = 10이고, 메서드는 실제 객체(B)의 오버라이딩된 get()이 호출되어 20이에요. 10 + 20 = 30.',
  },
  {
    id: 'p-slicing', lang: 'Python', topic: 'Python · 슬라이싱', prompt: OUTPUT,
    code: String.raw`a = [10, 20, 30, 40, 50, 60]
print(a[1:5:2], a[-2:], a[::-1][0])`,
    answers: ['[20, 40] [50, 60] 60'],
    explain: 'a[1:5:2]는 인덱스 1, 3 → [20, 40], a[-2:]는 마지막 두 개 → [50, 60], a[::-1][0]은 뒤집은 리스트의 첫 원소 → 60이에요.',
  },
  {
    id: 'c-static', lang: 'C', topic: 'C · static 변수', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int f() {
    static int n = 0;
    int m = 0;
    n += 2;
    m += 2;
    return n + m;
}
int main() {
    int r = 0;
    for (int i = 0; i < 3; i++) r += f();
    printf("%d", r);
    return 0;
}`,
    answers: ['18'],
    explain: 'static 변수 n은 호출 사이에 값이 유지되고(2, 4, 6), 지역 변수 m은 매번 0에서 시작해 2가 돼요. 반환값은 4, 6, 8이라 합은 18이에요.',
  },
  {
    id: 'j-static-counter', lang: 'Java', topic: 'Java · static 필드', prompt: OUTPUT,
    code: String.raw`class Counter {
    static int total = 0;
    int mine = 0;
    void up() { total++; mine++; }
}
public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.up(); a.up(); b.up();
        System.out.println(a.mine + " " + b.mine + " " + Counter.total);
    }
}`,
    answers: ['2 1 3'],
    explain: 'mine은 객체마다 따로(a는 2, b는 1), static total은 모든 객체가 공유해서 3이에요.',
  },
  {
    id: 'c-string-pointer', lang: 'C', topic: 'C · 문자열과 포인터', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
#include <string.h>
int main() {
    char s[] = "INFORMATION";
    char *p = s + 2;
    printf("%c%c", *p, *(p + 4));
    printf("%d", (int)strlen(p));
    return 0;
}`,
    answers: ['FA9'],
    explain: 'p는 s[2] = F를 가리키고, p + 4는 s[6] = A예요. strlen(p)는 "FORMATION"의 길이 9라서 FA9가 출력돼요.',
  },
  {
    id: 'p-dict-set', lang: 'Python', topic: 'Python · 집합과 딕셔너리', prompt: OUTPUT,
    code: String.raw`s = {1, 2, 3, 2, 1}
d = {'a': 1, 'b': 2}
d['c'] = len(s)
print(sum(d.values()), len(d))`,
    answers: ['6 3'],
    explain: '집합은 중복을 제거해 {1, 2, 3}이라 len(s) = 3이에요. d의 값은 1, 2, 3이라 합 6, 키는 3개예요.',
  },
  {
    id: 'j-overload', lang: 'Java', topic: 'Java · 오버로딩', prompt: OUTPUT,
    code: String.raw`public class Main {
    static int calc(int a) { return a * 2; }
    static int calc(int a, int b) { return a + b; }
    static double calc(double a) { return a / 2; }
    public static void main(String[] args) {
        System.out.println(calc(5) + calc(3, 4) + " " + calc(5.0));
    }
}`,
    answers: ['17 2.5'],
    explain: 'calc(5) = 10, calc(3, 4) = 7은 정수 덧셈으로 먼저 17이 되고, 그 뒤에 문자열이 붙어요. calc(5.0)은 double 버전이라 2.5예요.',
  },
  {
    id: 'c-switch', lang: 'C', topic: 'C · switch fall-through', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int n = 2, r = 0;
    switch (n) {
        case 1: r += 1;
        case 2: r += 10;
        case 3: r += 100;
            break;
        default: r += 1000;
    }
    printf("%d", r);
    return 0;
}`,
    answers: ['110'],
    explain: 'case 2부터 실행되고 break가 없어서 case 3까지 내려가요. 10 + 100 = 110에서 break로 빠져나와요.',
  },
  {
    id: 'j-string-eq', lang: 'Java', topic: 'Java · 문자열 비교', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        String a = "java";
        String b = "java";
        String c = new String("java");
        System.out.print(a == b);
        System.out.print(" " + (a == c));
        System.out.print(" " + a.equals(c));
    }
}`,
    answers: ['true false true'],
    explain: '리터럴 a, b는 같은 상수 풀 객체라 == 가 true, new String은 다른 객체라 false예요. equals는 내용을 비교해서 true예요.',
  },
  {
    id: 'c-recursion', lang: 'C', topic: 'C · 재귀 함수', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int f(int n) {
    if (n <= 1) return 1;
    return n * f(n - 2);
}
int main() {
    printf("%d", f(7) + f(6));
    return 0;
}`,
    answers: ['153'],
    explain: 'f(7) = 7 × 5 × 3 × 1 = 105, f(6) = 6 × 4 × 2 × f(0) = 48이에요. 합은 153이에요.',
  },
  {
    id: 'p-string', lang: 'Python', topic: 'Python · 문자열 메서드', prompt: OUTPUT,
    code: String.raw`s = "Information Processing"
print(s.upper().count("I"), s.split()[1][:4], s.find("o"))`,
    answers: ['3 Proc 3'],
    explain: '대문자로 바꾸면 I가 INFORMATION에 2개, PROCESSING에 1개라 3이에요. split()[1]은 "Processing"의 앞 4글자 "Proc", 첫 소문자 o의 위치는 3이에요.',
  },
  {
    id: 'j-abstract', lang: 'Java', topic: 'Java · 추상 클래스와 다형성', prompt: OUTPUT,
    code: String.raw`abstract class Shape {
    abstract int area();
}
class Rect extends Shape {
    int w, h;
    Rect(int w, int h) { this.w = w; this.h = h; }
    int area() { return w * h; }
}
class Square extends Rect {
    Square(int s) { super(s, s); }
}
public class Main {
    public static void main(String[] args) {
        Shape[] shapes = { new Rect(2, 5), new Square(3), new Rect(4, 1) };
        int sum = 0;
        for (Shape s : shapes) sum += s.area();
        System.out.println(sum);
    }
}`,
    answers: ['23'],
    explain: '10 + 9 + 4 = 23이에요. Square는 super(s, s)로 Rect의 생성자를 호출해 3 × 3이 돼요.',
  },
  {
    id: 'c-bitwise', lang: 'C', topic: 'C · 비트 연산', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a = 12, b = 10;
    printf("%d %d %d", a & b, a | b, a ^ b);
    return 0;
}`,
    answers: ['8 14 6'],
    explain: '12 = 1100, 10 = 1010이에요. AND = 1000(8), OR = 1110(14), XOR = 0110(6).',
  },
  {
    id: 'j-constructor', lang: 'Java', topic: 'Java · 생성자 호출 순서', prompt: OUTPUT,
    code: String.raw`class Parent {
    Parent() { System.out.print("P"); }
    Parent(int n) { System.out.print("P" + n); }
}
class Child extends Parent {
    Child() { System.out.print("C"); }
    Child(int n) { super(n); System.out.print("C" + n); }
}
public class Main {
    public static void main(String[] args) {
        new Child();
        System.out.print(" ");
        new Child(7);
    }
}`,
    answers: ['PC P7C7'],
    explain: '자식 생성자는 먼저 부모 생성자를 호출해요. super가 없으면 Parent()가 자동 호출되고, super(n)이 있으면 Parent(int)가 호출돼요.',
  },
  {
    id: 'p-comprehension', lang: 'Python', topic: 'Python · 리스트 컴프리헨션', prompt: OUTPUT,
    code: String.raw`nums = [i * i for i in range(1, 8) if i % 2 == 1]
print(nums, sum(nums) // len(nums))`,
    answers: ['[1, 9, 25, 49] 21'],
    explain: '1~7 중 홀수 1, 3, 5, 7의 제곱이에요. 합 84를 4로 몫 나눗셈하면 21이에요.',
  },
  {
    id: 'c-struct', lang: 'C', topic: 'C · 구조체 포인터', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
struct Student { char name[10]; int score; };
int main() {
    struct Student s[3] = {{"Kim", 80}, {"Lee", 95}, {"Park", 70}};
    struct Student *p = s;
    int best = 0;
    for (int i = 1; i < 3; i++)
        if ((p + i)->score > (p + best)->score) best = i;
    printf("%s %d", s[best].name, (p + 2)->score - p->score);
    return 0;
}`,
    answers: ['Lee -10'],
    explain: '최고 점수는 Lee의 95예요. (p + 2)->score - p->score = 70 - 80 = -10이에요.',
  },
  {
    id: 'j-finally', lang: 'Java', topic: 'Java · 예외와 finally', prompt: OUTPUT,
    code: String.raw`public class Main {
    static int test(int n) {
        try {
            if (n == 0) throw new ArithmeticException();
            return 10 / n;
        } catch (ArithmeticException e) {
            return -1;
        } finally {
            System.out.print("F");
        }
    }
    public static void main(String[] args) {
        int a = test(2);
        int b = test(0);
        System.out.println(" " + (a + b));
    }
}`,
    answers: ['FF 4'],
    explain: 'finally는 return이 있어도 항상 실행돼서 F가 두 번 찍혀요. a = 5, b = -1이라 합은 4예요.',
  },
  {
    id: 'c-2d-array', lang: 'C', topic: 'C · 2차원 배열', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int sum = 0;
    for (int i = 0; i < 3; i++)
        sum += m[i][i] + m[i][2 - i];
    printf("%d", sum - m[1][1]);
    return 0;
}`,
    answers: ['25'],
    explain: '주대각선 1 + 5 + 9 = 15, 반대 대각선 3 + 5 + 7 = 15라 합 30이에요. 가운데 5가 두 번 더해졌으니 빼면 25예요.',
  },
  {
    id: 'p-class-attr', lang: 'Python', topic: 'Python · 클래스 변수', prompt: OUTPUT,
    code: String.raw`class Account:
    rate = 0.1
    def __init__(self, money):
        self.money = money
    def interest(self):
        return int(self.money * self.rate)

a = Account(1000)
b = Account(5000)
Account.rate = 0.2
b.rate = 0.5
print(a.interest(), b.interest())`,
    answers: ['200 2500'],
    explain: 'a는 클래스 변수 rate(0.2로 바뀜)를 써서 200, b는 인스턴스 변수 rate = 0.5가 생겨서 2500이에요.',
  },
  {
    id: 'j-array-ref', lang: 'Java', topic: 'Java · 배열 참조 전달', prompt: OUTPUT,
    code: String.raw`public class Main {
    static void change(int[] arr, int x) {
        arr[0] = 100;
        x = 100;
    }
    public static void main(String[] args) {
        int[] arr = {1, 2, 3};
        int x = 1;
        change(arr, x);
        System.out.println(arr[0] + x);
    }
}`,
    answers: ['101'],
    explain: '배열은 참조가 전달돼서 arr[0]이 100으로 바뀌지만, 기본형 x는 값만 복사돼서 1 그대로예요.',
  },
  {
    id: 'c-swap', lang: 'C', topic: 'C · 값 전달과 주소 전달', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
void swap1(int a, int b) { int t = a; a = b; b = t; }
void swap2(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int main() {
    int x = 3, y = 9;
    swap1(x, y);
    printf("%d%d ", x, y);
    swap2(&x, &y);
    printf("%d%d", x, y);
    return 0;
}`,
    answers: ['39 93'],
    explain: 'swap1은 값 복사라 원본이 안 바뀌고, swap2는 주소로 원본을 바꿔요.',
  },
  {
    id: 'j-string-methods', lang: 'Java', topic: 'Java · String 메서드', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        String s = "ENGINEER";
        System.out.print(s.indexOf("E") + s.lastIndexOf("E"));
        System.out.print(s.substring(2, 5));
        System.out.print(new StringBuilder("ABC").reverse());
    }
}`,
    answers: ['6GINCBA'],
    explain: 'indexOf("E") = 0, lastIndexOf("E") = 6이라 6이 출력돼요. substring(2, 5)는 GIN, reverse()는 CBA예요.',
  },
  {
    id: 'p-args', lang: 'Python', topic: 'Python · 가변 인자와 키워드 인자', prompt: OUTPUT,
    code: String.raw`def f(x, *args, y=10):
    return x + sum(args) + y

print(f(1), f(1, 2, 3), f(1, 2, y=0))`,
    answers: ['11 16 3'],
    explain: 'f(1) = 1 + 0 + 10, f(1, 2, 3) = 1 + 5 + 10, f(1, 2, y=0) = 1 + 2 + 0이에요.',
  },
  {
    id: 'c-bubble', lang: 'C', topic: 'C · 버블 정렬', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a[5] = {5, 1, 4, 2, 3};
    int cnt = 0;
    for (int i = 0; i < 4; i++)
        for (int j = 0; j < 4 - i; j++)
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                cnt++;
            }
    for (int i = 0; i < 5; i++) printf("%d", a[i]);
    printf(" %d", cnt);
    return 0;
}`,
    answers: ['12345 6'],
    explain: '버블 정렬의 교환 횟수는 역순 쌍의 개수와 같아요. (5,1) (5,4) (5,2) (5,3) (4,2) (4,3)으로 6번이에요.',
  },
  {
    id: 'j-interface', lang: 'Java', topic: 'Java · 인터페이스 default 메서드', prompt: OUTPUT,
    code: String.raw`interface Animal {
    String sound();
    default String speak() { return sound() + sound(); }
}
class Dog implements Animal {
    public String sound() { return "Bow"; }
}
class Cat implements Animal {
    public String sound() { return "Meow"; }
    public String speak() { return sound(); }
}
public class Main {
    public static void main(String[] args) {
        Animal[] list = { new Dog(), new Cat() };
        for (Animal a : list) System.out.print(a.speak() + " ");
    }
}`,
    answers: ['BowBow Meow'],
    explain: 'Dog는 default speak()를 그대로 써서 BowBow, Cat은 speak()를 오버라이딩해서 Meow예요.',
  },
  {
    id: 'c-increment', lang: 'C', topic: 'C · 전위/후위 증가', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int a = 5, b, c;
    b = a++ + 3;
    c = ++a * 2;
    printf("%d %d %d", a, b, c);
    return 0;
}`,
    answers: ['7 8 14'],
    explain: 'a++는 5를 쓰고 6이 돼서 b = 8이에요. ++a는 먼저 7이 되고 c = 14예요.',
  },
  {
    id: 'p-lambda', lang: 'Python', topic: 'Python · map과 filter', prompt: OUTPUT,
    code: String.raw`data = [3, 8, 1, 6, 5]
r = list(map(lambda x: x * 2, filter(lambda x: x > 4, data)))
print(r, max(data) - min(data))`,
    answers: ['[16, 12, 10] 7'],
    explain: '4보다 큰 8, 6, 5를 2배 해서 [16, 12, 10]이에요. 최댓값 8 - 최솟값 1 = 7이에요.',
  },
  {
    id: 'j-fibonacci', lang: 'Java', topic: 'Java · 재귀', prompt: OUTPUT,
    code: String.raw`public class Main {
    static int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 0; i < 7; i++) sum += fib(i);
        System.out.println(sum);
    }
}`,
    answers: ['20'],
    explain: 'fib(0)~fib(6)은 0, 1, 1, 2, 3, 5, 8이고 합은 20이에요.',
  },
  {
    id: 'c-reverse', lang: 'C', topic: 'C · 문자열 뒤집기', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
#include <string.h>
int main() {
    char s[] = "KOREA";
    int n = strlen(s);
    for (int i = 0; i < n / 2; i++) {
        char t = s[i];
        s[i] = s[n - 1 - i];
        s[n - 1 - i] = t;
    }
    printf("%s %c", s, s[n / 2]);
    return 0;
}`,
    answers: ['AEROK R'],
    explain: '양 끝부터 맞바꿔 AEROK가 돼요. 가운데 s[2]는 R이에요.',
  },
  {
    id: 'j-casting', lang: 'Java', topic: 'Java · 정수 나눗셈과 형변환', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int a = 7, b = 2;
        double c = a / b;
        double d = (double) a / b;
        System.out.println(c + " " + d + " " + (a % b == 1 ? "odd" : "even"));
    }
}`,
    answers: ['3.0 3.5 odd'],
    explain: 'a / b는 정수 나눗셈 3이 먼저 되고 double로 바뀌어 3.0이에요. (double) a / b는 3.5예요.',
  },
  {
    id: 'p-string-repeat', lang: 'Python', topic: 'Python · 문자열 연산', prompt: OUTPUT,
    code: String.raw`x = "abc"
y = x * 2 + x[::-1]
print(y, len(y), y.index("c"))`,
    answers: ['abcabccba 9 2'],
    explain: 'x * 2 = abcabc에 뒤집은 cba를 붙여 abcabccba예요. 길이 9, 처음 c의 위치는 2예요.',
  },
  {
    id: 'c-prime', lang: 'C', topic: 'C · 소수 판별', prompt: OUTPUT,
    code: String.raw`#include <stdio.h>
int main() {
    int count = 0;
    for (int n = 2; n <= 20; n++) {
        int prime = 1;
        for (int d = 2; d * d <= n; d++)
            if (n % d == 0) { prime = 0; break; }
        if (prime) count++;
    }
    printf("%d", count);
    return 0;
}`,
    answers: ['8'],
    explain: '20 이하 소수는 2, 3, 5, 7, 11, 13, 17, 19로 8개예요.',
  },
];

const sql = [
  {
    id: 's-where', topic: 'SQL · WHERE 조건', prompt: SQL_OUTPUT,
    code: `${STUDENT_TABLE}\n\nSELECT COUNT(*) FROM STUDENT\nWHERE DEPT = '컴퓨터' AND SCORE >= 80;`,
    setup: STUDENT_SETUP, query: `SELECT COUNT(*) FROM STUDENT WHERE DEPT = '컴퓨터' AND SCORE >= 80;`,
    answers: ['2'],
    explain: '컴퓨터 학과 중 80점 이상은 김철수(85), 정우성(95) 2명이에요.',
  },
  {
    id: 's-having', topic: 'SQL · GROUP BY / HAVING', prompt: SQL_OUTPUT,
    code: `${STUDENT_TABLE}\n\nSELECT DEPT, MAX(SCORE) FROM STUDENT\nGROUP BY DEPT\nHAVING COUNT(*) >= 3;`,
    setup: STUDENT_SETUP, query: `SELECT DEPT, MAX(SCORE) FROM STUDENT GROUP BY DEPT HAVING COUNT(*) >= 3;`,
    answers: ['컴퓨터 95', '컴퓨터, 95', '컴퓨터|95'],
    explain: '학생이 3명 이상인 학과는 컴퓨터뿐이고, 그 중 최고 점수는 95예요.',
  },
  {
    id: 's-join', topic: 'SQL · JOIN', prompt: SQL_OUTPUT,
    code: `${STUDENT_TABLE}\n\n${DEPT_TABLE}\n\nSELECT COUNT(*)\nFROM STUDENT S JOIN DEPT D ON S.DEPT = D.DNAME\nWHERE D.BUILDING = 'B동';`,
    setup: STUDENT_SETUP, query: `SELECT COUNT(*) FROM STUDENT S JOIN DEPT D ON S.DEPT = D.DNAME WHERE D.BUILDING = 'B동';`,
    answers: ['2'],
    explain: 'B동은 전자 학과이고 전자 학과 학생은 이영희, 최지우 2명이에요.',
  },
  {
    id: 's-left-join', topic: 'SQL · LEFT OUTER JOIN', prompt: SQL_OUTPUT,
    code: `${STUDENT_TABLE}\n\n${DEPT_TABLE}\n\nSELECT COUNT(*)\nFROM DEPT D LEFT OUTER JOIN STUDENT S ON D.DNAME = S.DEPT;`,
    setup: STUDENT_SETUP, query: `SELECT COUNT(*) FROM DEPT D LEFT OUTER JOIN STUDENT S ON D.DNAME = S.DEPT;`,
    answers: ['6'],
    explain: '컴퓨터 3행 + 전자 2행에, 학생이 없는 기계도 NULL과 함께 1행이 남아서 6행이에요.',
  },
  {
    id: 's-subquery', topic: 'SQL · 서브쿼리', prompt: SQL_OUTPUT,
    code: `${STUDENT_TABLE}\n\nSELECT COUNT(*) FROM STUDENT\nWHERE SCORE > (SELECT AVG(SCORE) FROM STUDENT);`,
    setup: STUDENT_SETUP, query: `SELECT COUNT(*) FROM STUDENT WHERE SCORE > (SELECT AVG(SCORE) FROM STUDENT);`,
    answers: ['3'],
    explain: '평균은 414 / 5 = 82.8이에요. 이보다 높은 85, 92, 95로 3명이에요.',
  },
  {
    id: 's-update', topic: 'SQL · UPDATE', prompt: '다음 SQL을 순서대로 실행했을 때 마지막 SELECT의 결과를 쓰시오.',
    code: `${STUDENT_TABLE}\n\nUPDATE STUDENT SET SCORE = SCORE + 5 WHERE DEPT = '전자';\nSELECT SUM(SCORE) FROM STUDENT WHERE DEPT = '전자';`,
    setup: STUDENT_SETUP, query: `UPDATE STUDENT SET SCORE = SCORE + 5 WHERE DEPT = '전자'; SELECT SUM(SCORE) FROM STUDENT WHERE DEPT = '전자';`,
    answers: ['166'],
    explain: '전자 학과 두 명이 각각 5점씩 올라 97 + 69 = 166이에요.',
  },
  {
    id: 's-distinct', topic: 'SQL · DISTINCT', prompt: SQL_OUTPUT,
    code: `${STUDENT_TABLE}\n\nSELECT COUNT(DISTINCT DEPT) FROM STUDENT;`,
    setup: STUDENT_SETUP, query: `SELECT COUNT(DISTINCT DEPT) FROM STUDENT;`,
    answers: ['2'],
    explain: '중복을 뺀 학과는 컴퓨터, 전자 2개예요.',
  },
  {
    id: 's-in', topic: 'SQL · IN 서브쿼리', prompt: SQL_OUTPUT,
    code: `${STUDENT_TABLE}\n\n${DEPT_TABLE}\n\nSELECT SUM(SCORE) FROM STUDENT\nWHERE DEPT IN (SELECT DNAME FROM DEPT WHERE BUILDING <> 'A동');`,
    setup: STUDENT_SETUP, query: `SELECT SUM(SCORE) FROM STUDENT WHERE DEPT IN (SELECT DNAME FROM DEPT WHERE BUILDING <> 'A동');`,
    answers: ['156'],
    explain: 'A동이 아닌 학과는 전자, 기계예요. 해당 학생은 전자 학과 92 + 64 = 156이에요.',
  },
];

const BLANK = '다음 설명에 해당하는 용어를 쓰시오.';
const theory = [
  { id: 't-content-coupling', topic: '소프트웨어 설계 · 결합도', prompt: BLANK, code: '한 모듈이 다른 모듈의 내부 기능이나 내부 자료를 직접 참조하거나 수정하는, 가장 강한 결합도', answers: ['내용 결합도', '내용결합도', 'Content Coupling', 'Content'], explain: '결합도는 약한 순서로 자료 < 스탬프 < 제어 < 외부 < 공통 < 내용 결합도예요.' },
  { id: 't-functional-cohesion', topic: '소프트웨어 설계 · 응집도', prompt: BLANK, code: '모듈 내부의 모든 요소가 단일 기능을 수행하기 위해 관련되어 있는, 가장 바람직한 응집도', answers: ['기능적 응집도', '기능 응집도', 'Functional Cohesion', 'Functional'], explain: '응집도는 강한 순서로 기능적 > 순차적 > 교환적 > 절차적 > 시간적 > 논리적 > 우연적 응집도예요.' },
  { id: 't-atomicity', topic: '데이터베이스 · 트랜잭션', prompt: '트랜잭션의 특성(ACID) 중 다음 설명에 해당하는 것을 쓰시오.', code: '트랜잭션의 연산은 데이터베이스에 모두 반영되거나 전혀 반영되지 않아야 한다. (All or Nothing)', answers: ['원자성', 'Atomicity'], explain: 'ACID는 원자성(Atomicity), 일관성(Consistency), 독립성(Isolation), 지속성(Durability)이에요.' },
  { id: 't-2nf', topic: '데이터베이스 · 정규화', prompt: BLANK, code: '1정규형을 만족하는 릴레이션에서 부분 함수적 종속을 제거하여 만족하게 되는 정규형', answers: ['제2정규형', '2정규형', '2NF', '제 2 정규형'], explain: '1NF(원자값) → 2NF(부분 함수 종속 제거) → 3NF(이행 함수 종속 제거) → BCNF(결정자이면서 후보키가 아닌 것 제거) 순서예요.' },
  { id: 't-singleton', topic: '디자인 패턴 · 생성', prompt: BLANK, code: '클래스의 인스턴스가 오직 하나만 생성되도록 보장하고, 어디서든 그 인스턴스에 접근할 수 있게 하는 생성 패턴', answers: ['싱글톤', '싱글톤 패턴', 'Singleton', 'Singleton Pattern'], explain: '생성 패턴: 싱글톤, 팩토리 메서드, 추상 팩토리, 빌더, 프로토타입이에요.' },
  { id: 't-black-box', topic: '테스트 · 블랙박스', prompt: BLANK, code: '프로그램의 내부 구조를 보지 않고 요구사항 명세를 기준으로 입력과 출력만으로 검사하는 테스트. 동등 분할, 경계값 분석 등이 있다.', answers: ['블랙박스 테스트', '블랙박스', 'Black Box Test', 'Black Box', '명세 기반 테스트'], explain: '내부 코드 구조(문장, 분기, 조건 커버리지)를 보는 테스트는 화이트박스 테스트예요.' },
  { id: 't-routing-layer', topic: '네트워크 · OSI 7계층', prompt: 'OSI 7계층 중 다음 설명에 해당하는 계층을 쓰시오.', code: '논리 주소(IP)를 사용해 송신지에서 목적지까지 최적의 경로를 설정(라우팅)하는 계층', answers: ['네트워크 계층', '네트워크', 'Network Layer', 'Network', '3계층'], explain: '물리 - 데이터링크 - 네트워크 - 전송 - 세션 - 표현 - 응용 순서예요. 라우터가 동작하는 곳이 네트워크 계층이에요.' },
  { id: 't-sql-injection', topic: '보안 · 웹 공격', prompt: BLANK, code: '웹 애플리케이션의 입력값에 악의적인 SQL 구문을 삽입하여 데이터베이스를 비정상적으로 조회·조작하는 공격', answers: ['SQL 인젝션', 'SQL Injection', 'SQL 삽입', 'SQL인젝션'], explain: '입력값 검증과 PreparedStatement(바인딩 변수) 사용으로 막을 수 있어요.' },
  { id: 't-lru', topic: '운영체제 · 페이지 교체', prompt: BLANK, code: '페이지 교체 알고리즘 중, 가장 오랫동안 사용되지 않은 페이지를 교체하는 기법', answers: ['LRU', 'Least Recently Used'], explain: 'FIFO는 먼저 들어온 페이지, LFU는 사용 횟수가 가장 적은 페이지, OPT는 앞으로 가장 오래 쓰지 않을 페이지를 교체해요.' },
  { id: 't-entity-integrity', topic: '데이터베이스 · 무결성', prompt: BLANK, code: '기본키를 구성하는 속성은 NULL 값이나 중복 값을 가질 수 없다는 무결성 제약 조건', answers: ['개체 무결성', '개체무결성', 'Entity Integrity'], explain: '외래키 값이 참조하는 테이블의 기본키 값이거나 NULL이어야 한다는 건 참조 무결성이에요.' },
  { id: 't-subnet-hosts', topic: '네트워크 · 서브넷', prompt: '다음 물음에 답하시오. (숫자만)', code: 'IP 주소 192.168.10.0/26 네트워크에서 하나의 서브넷에 호스트로 할당할 수 있는 IP 주소의 개수는?', answers: ['62', '62개'], explain: '/26이면 호스트 비트가 6개라 2^6 = 64개예요. 네트워크 주소와 브로드캐스트 주소 2개를 빼면 62개예요.' },
  { id: 't-observer', topic: '디자인 패턴 · 행위', prompt: BLANK, code: '한 객체의 상태가 변하면 그 객체에 의존하는 다른 객체들에게 자동으로 알림이 가고 갱신되도록 하는, 일대다 의존 관계의 행위 패턴', answers: ['옵저버', '옵서버', '옵저버 패턴', 'Observer', 'Observer Pattern'], explain: '행위 패턴: 옵저버, 전략, 커맨드, 상태, 템플릿 메서드, 반복자, 중재자, 방문자 등이 있어요.' },
  { id: 't-stub', topic: '테스트 · 통합 테스트', prompt: BLANK, code: '하향식 통합 테스트에서 아직 개발되지 않은 하위 모듈을 대신하기 위해 임시로 만드는 시험용 모듈', answers: ['스텁', 'Stub', '테스트 스텁', 'Test Stub'], explain: '상향식 통합 테스트에서 상위 모듈을 대신하는 건 테스트 드라이버(Driver)예요.' },
  { id: 't-arp', topic: '네트워크 · 프로토콜', prompt: BLANK, code: '네트워크에서 IP 주소를 물리적 주소인 MAC 주소로 변환해 주는 프로토콜', answers: ['ARP', 'Address Resolution Protocol'], explain: '반대로 MAC 주소로 IP 주소를 알아내는 건 RARP예요.' },
  { id: 't-hold-wait', topic: '운영체제 · 교착상태', prompt: '교착상태 발생의 필요 충분 조건 중 다음 설명에 해당하는 것을 쓰시오.', code: '프로세스가 최소 하나의 자원을 점유한 상태로, 다른 프로세스가 가진 자원을 추가로 얻기 위해 기다리는 조건', answers: ['점유와 대기', '점유 대기', '점유및대기', 'Hold and Wait'], explain: '교착상태 4조건: 상호 배제, 점유와 대기, 비선점, 환형 대기예요.' },
  { id: 't-bcnf', topic: '데이터베이스 · 정규화', prompt: BLANK, code: '3정규형을 만족하면서, 모든 결정자가 후보키가 되도록 "결정자이면서 후보키가 아닌 것"을 제거한 정규형', answers: ['BCNF', '보이스코드 정규형', 'Boyce-Codd 정규형', '보이스-코드 정규형'], explain: '그 다음은 다치 종속을 제거한 4NF, 조인 종속을 제거한 5NF예요.' },
  { id: 't-aes', topic: '보안 · 암호화', prompt: BLANK, code: 'DES의 취약점을 보완하기 위해 미국 NIST가 표준으로 채택한 128비트 블록 크기의 대칭키 암호 알고리즘', answers: ['AES', 'Advanced Encryption Standard'], explain: '대칭키: DES, 3DES, AES, SEED, ARIA. 비대칭키(공개키): RSA, ECC, ElGamal이에요.' },
  { id: 't-use-case', topic: 'UML · 다이어그램', prompt: BLANK, code: '사용자(액터)의 관점에서 시스템이 제공하는 기능과 액터 간의 상호작용을 표현하는 UML 다이어그램', answers: ['유스케이스 다이어그램', '유스케이스', 'Use Case Diagram', 'Use Case', '유즈케이스 다이어그램'], explain: '구조 다이어그램: 클래스, 객체, 컴포넌트, 배치. 행위 다이어그램: 유스케이스, 시퀀스, 활동, 상태 등이에요.' },
  { id: 't-fifo-faults', topic: '운영체제 · 페이지 부재', prompt: '다음 조건에서 FIFO 페이지 교체 알고리즘을 사용할 때 페이지 부재(Page Fault) 횟수를 쓰시오. (숫자만)', code: '페이지 프레임 수: 3 (처음에는 비어 있음)\n참조 순서: 1 2 3 4 1 2 5 1 2 3 4 5', answers: ['9', '9회', '9번'], explain: '1, 2, 3, 4, 1, 2, 5에서 7번, 이후 3, 4에서 2번 더 부재가 나서 9번이에요. (프레임을 4개로 늘리면 오히려 10번이 되는 Belady의 모순 예제예요.)' },
  { id: 't-grant', topic: 'SQL · DCL', prompt: BLANK, code: '데이터베이스 관리자가 사용자에게 특정 객체에 대한 권한을 부여할 때 사용하는 DCL 명령어', answers: ['GRANT'], explain: '권한 회수는 REVOKE예요. DCL에는 GRANT, REVOKE, COMMIT, ROLLBACK 등이 있어요.' },
  { id: 't-scrum', topic: '소프트웨어 공학 · 애자일', prompt: BLANK, code: '애자일 방법론의 하나로, 2~4주 단위의 스프린트로 반복 개발하며 제품 책임자, 스크럼 마스터, 개발팀으로 구성되고 매일 짧은 회의를 하는 개발 프레임워크', answers: ['스크럼', 'Scrum'], explain: '스크럼 산출물: 제품 백로그, 스프린트 백로그, 번다운 차트예요.' },
  { id: 't-boundary', topic: '테스트 · 블랙박스 기법', prompt: BLANK, code: '입력 조건의 중간값보다 경계 부근에서 오류가 발생할 확률이 높다는 점을 이용해, 경계값을 테스트 케이스로 선정하는 블랙박스 테스트 기법', answers: ['경계값 분석', '경계값분석', '경곗값 분석', 'Boundary Value Analysis'], explain: '입력 범위를 유효/무효 구간으로 나눠 대표값을 고르는 건 동등 분할(Equivalence Partitioning)이에요.' },
  { id: 't-ddos', topic: '보안 · 서비스 거부 공격', prompt: BLANK, code: '여러 대의 감염된 좀비 PC를 이용해 특정 서버에 대량의 트래픽을 동시에 보내 정상적인 서비스를 불가능하게 만드는 공격', answers: ['DDoS', 'DDOS', '분산 서비스 거부 공격', '분산서비스거부', 'Distributed Denial of Service'], explain: '공격자 - 마스터(핸들러) - 에이전트(좀비) 구조예요. 도구로는 Trinoo, TFN, Stacheldraht 등이 있어요.' },
  { id: 't-hrn', topic: '운영체제 · 스케줄링', prompt: BLANK, code: 'SJF의 단점(긴 작업의 기아 현상)을 보완하기 위해 (대기 시간 + 서비스 시간) / 서비스 시간으로 우선순위를 계산하는 비선점 스케줄링 기법', answers: ['HRN', 'Highest Response ratio Next', 'HRRN'], explain: '대기 시간이 길어질수록 우선순위가 올라가서 기아를 막아요.' },
  { id: 't-cardinality', topic: '데이터베이스 · 관계 모델', prompt: BLANK, code: '릴레이션에서 튜플(행)의 개수', answers: ['카디널리티', 'Cardinality', '기수'], explain: '속성(열)의 개수는 차수(Degree)예요.' },
  { id: 't-sequence', topic: 'UML · 다이어그램', prompt: BLANK, code: '객체들 사이에 주고받는 메시지를 시간의 흐름(생명선)에 따라 표현하는 UML 상호작용 다이어그램', answers: ['시퀀스 다이어그램', '시퀀스', 'Sequence Diagram', 'Sequence', '순차 다이어그램'], explain: '구성 요소: 액터, 객체, 생명선, 실행(활성) 박스, 메시지예요.' },
  { id: 't-rsa', topic: '보안 · 암호화', prompt: BLANK, code: '큰 숫자를 소인수분해하기 어렵다는 점에 기반한, 1978년 MIT의 세 연구자가 개발한 대표적인 공개키 암호 알고리즘', answers: ['RSA'], explain: '이산대수 문제 기반은 ElGamal, 타원곡선 기반은 ECC예요.' },
  { id: 't-truncate', topic: 'SQL · DDL', prompt: BLANK, code: '테이블의 구조는 그대로 두고 모든 행(데이터)을 한 번에 삭제하는 DDL 명령어 (롤백 불가)', answers: ['TRUNCATE', 'TRUNCATE TABLE'], explain: 'DELETE는 DML이라 조건 삭제와 롤백이 가능하고, DROP은 테이블 구조까지 삭제해요.' },
  { id: 't-factory-method', topic: '디자인 패턴 · 생성', prompt: BLANK, code: '객체를 생성하는 인터페이스는 상위 클래스에 두고, 어떤 클래스의 인스턴스를 만들지는 서브클래스가 결정하도록 하는 생성 패턴 (Virtual Constructor)', answers: ['팩토리 메서드', '팩토리 메소드', '팩토리메서드', 'Factory Method', 'Factory Method Pattern'], explain: '관련 객체들을 묶어 구체 클래스 없이 생성하는 건 추상 팩토리(Abstract Factory)예요.' },
  { id: 't-3-way', topic: '네트워크 · TCP', prompt: BLANK, code: 'TCP에서 연결을 설정할 때 SYN → SYN+ACK → ACK 세 번의 패킷 교환으로 신뢰성 있는 연결을 맺는 과정', answers: ['3-way handshake', '3 way handshake', '3웨이 핸드셰이크', '3-way 핸드셰이크', '쓰리웨이 핸드셰이크', 'Three-way handshake'], explain: '연결 종료는 FIN/ACK를 주고받는 4-way handshake예요.' },
  { id: 't-referential', topic: '데이터베이스 · 무결성', prompt: BLANK, code: '외래키 값은 NULL이거나, 참조하는 릴레이션의 기본키 값과 같아야 한다는 무결성 제약 조건', answers: ['참조 무결성', '참조무결성', 'Referential Integrity'], explain: '그 밖에 도메인 무결성(속성 값이 정의된 도메인에 속해야 함)도 있어요.' },
  { id: 't-pair', topic: '소프트웨어 공학 · XP', prompt: BLANK, code: 'XP(eXtreme Programming)의 실천 방법으로, 두 명의 개발자가 하나의 컴퓨터에서 한 명은 코드를 작성하고 다른 한 명은 검토하며 함께 개발하는 것', answers: ['짝 프로그래밍', '짝프로그래밍', '페어 프로그래밍', 'Pair Programming'], explain: 'XP 실천 방법: 짝 프로그래밍, 테스트 주도 개발, 지속적인 통합, 리팩토링, 공동 코드 소유, 작은 릴리즈 등이에요.' },
  { id: 't-sso', topic: '보안 · 인증', prompt: BLANK, code: '한 번의 로그인(인증)으로 여러 개의 시스템이나 서비스를 추가 인증 없이 이용할 수 있게 하는 인증 방식', answers: ['SSO', 'Single Sign On', 'Single Sign-On', '싱글 사인온'], explain: '대표 프로토콜로 SAML, OAuth/OpenID Connect가 쓰여요.' },
  { id: 't-raid1', topic: '운영체제 · 저장장치', prompt: '다음 설명에 해당하는 RAID 레벨을 쓰시오.', code: '두 개 이상의 디스크에 같은 데이터를 똑같이 복사해 저장하는 미러링(Mirroring) 방식', answers: ['RAID 1', 'RAID1', '1', '레이드1'], explain: 'RAID 0은 스트라이핑(중복 없음), RAID 5는 패리티를 분산 저장해요.' },
  { id: 't-functional-model', topic: '분석 · 럼바우 OMT', prompt: '럼바우(Rumbaugh)의 객체 모델링 기법 중 다음 설명에 해당하는 모델링을 쓰시오.', code: '자료 흐름도(DFD)를 이용해 다수의 프로세스 사이의 자료 흐름을 중심으로 처리 과정을 표현하는 모델링', answers: ['기능 모델링', '기능모델링', '기능 모델', 'Functional Modeling', 'Functional'], explain: '럼바우 3단계: 객체 모델링(객체 다이어그램) → 동적 모델링(상태 다이어그램) → 기능 모델링(DFD)이에요.' },
  { id: 't-phishing', topic: '보안 · 사회공학', prompt: BLANK, code: '금융기관 등을 사칭한 메일이나 문자로 사용자를 정상 사이트처럼 위장한 가짜 사이트로 유도해 개인정보나 금융정보를 빼내는 공격', answers: ['피싱', 'Phishing'], explain: '문자 메시지를 이용하면 스미싱(Smishing), 음성 전화를 이용하면 보이스 피싱(Vishing)이에요.' },
  { id: 't-scm', topic: '소프트웨어 공학 · 형상 관리', prompt: BLANK, code: '소프트웨어 개발 과정에서 만들어지는 산출물의 변경 사항을 식별·통제·기록하고 관리하는 활동. 대표 도구로 Git, SVN이 있다.', answers: ['형상 관리', '형상관리', 'SCM', 'Software Configuration Management', '소프트웨어 형상 관리'], explain: '형상 관리 절차: 형상 식별 → 형상 통제 → 형상 감사 → 형상 기록(상태 보고)이에요.' },
];

// 하루에 코드 문제(코드 결과·SQL) 1개와 이론 문제 1개가 나와요.
// 언어·분야별로 한 문제씩 번갈아 꺼내서 같은 종류가 며칠 연속으로 나오지 않게 해요.
function roundRobin(groups) {
  const queues = groups.map(group => [...group]);
  const order = [];
  while (queues.some(queue => queue.length)) {
    for (const queue of queues) if (queue.length) order.push(queue.shift());
  }
  return order;
}

const allCode = [...code, ...CODE_C_PYTHON, ...CODE_JAVA_SQL.filter(item => item.lang)];
const allSql = [...sql, ...CODE_JAVA_SQL.filter(item => !item.lang)];
const byLang = lang => allCode.filter(item => item.lang === lang).map(item => ({ ...item, type: 'code' }));
export const CERT_CODE = roundRobin([byLang('C'), byLang('Java'), allSql.map(item => ({ ...item, type: 'sql' })), byLang('Python')]);

const allTheory = [...theory, ...THEORY_MORE].map(item => ({ ...item, type: 'theory' }));
const areas = [...new Set(allTheory.map(item => item.topic.split(' · ')[0]))];
export const CERT_THEORY = roundRobin(areas.map(area => allTheory.filter(item => item.topic.split(' · ')[0] === area)));
