// 정보처리기사 실기 대비 추가 문제 (Java · SQL). 기출 유형을 참고해 새로 작성한 문제예요.
// Java·SQL 실행형 문제의 answers[0]은 실제로 실행해서 확인한 결과예요.
// 빈칸 키워드 문제는 setup/query가 null이에요.

const OUTPUT = '다음 프로그램의 실행 결과를 쓰시오.';
const SQL_OUTPUT = '다음 SQL을 실행했을 때의 결과를 쓰시오.';
const SQL_BLANK = '다음 SQL의 빈칸에 들어갈 키워드를 쓰시오.';

const java = [
  {
    id: 'j2-override-call', lang: 'Java', topic: 'Java · 오버라이딩', prompt: OUTPUT,
    code: String.raw`class A {
    int f() { return 1; }
    int g() { return f() * 10; }
}
class B extends A {
    int f() { return 2; }
}
public class Main {
    public static void main(String[] args) {
        A x = new B();
        System.out.println(x.g());
    }
}`,
    answers: ['20'],
    explain: 'g()는 A에 있지만 안에서 부르는 f()는 실제 객체(B)의 오버라이딩된 f()가 호출돼서 2*10=20이에요.',
  },
  {
    id: 'j2-overload-resolve', lang: 'Java', topic: 'Java · 오버로딩', prompt: OUTPUT,
    code: String.raw`public class Main {
    static void p(int x)    { System.out.print("I"); }
    static void p(long x)   { System.out.print("L"); }
    static void p(double x) { System.out.print("D"); }
    static void p(Object x) { System.out.print("O"); }
    public static void main(String[] args) {
        byte b = 1;
        p(b); p(3L); p(2.0f); p('a'); p("s");
        Integer i = 5;
        p(i);
    }
}`,
    answers: ['ILDIOO'],
    explain: 'byte·char는 int로, float는 double로 넓혀져요. Integer는 언박싱보다 Object로의 업캐스팅이 먼저 선택돼서 O예요.',
  },
  {
    id: 'j2-field-hiding', lang: 'Java', topic: 'Java · 필드 하이딩', prompt: OUTPUT,
    code: String.raw`class P {
    String n = "P";
    String get() { return n; }
}
class C extends P {
    String n = "C";
    String get() { return n; }
}
public class Main {
    public static void main(String[] args) {
        P o = new C();
        System.out.println(o.n + o.get() + ((C) o).n);
    }
}`,
    answers: ['PCC'],
    explain: '필드는 오버라이딩되지 않아서 참조 타입(P)의 n이 보이고, 메서드는 실제 객체(C)의 것이 호출돼요.',
  },
  {
    id: 'j2-static-hiding', lang: 'Java', topic: 'Java · static 메서드 하이딩', prompt: OUTPUT,
    code: String.raw`class P {
    static String s() { return "P"; }
    String i() { return "p"; }
}
class C extends P {
    static String s() { return "C"; }
    String i() { return "c"; }
}
public class Main {
    public static void main(String[] args) {
        P o = new C();
        System.out.println(o.s() + o.i());
    }
}`,
    answers: ['Pc'],
    explain: 'static 메서드는 오버라이딩이 아니라 하이딩이라 참조 타입(P) 기준으로 호출되고, 인스턴스 메서드는 C의 것이 호출돼요.',
  },
  {
    id: 'j2-init-block-order', lang: 'Java', topic: 'Java · 초기화 블록 순서', prompt: OUTPUT,
    code: String.raw`class P {
    static { System.out.print("1"); }
    { System.out.print("2"); }
    P() { System.out.print("3"); }
}
class C extends P {
    static { System.out.print("4"); }
    { System.out.print("5"); }
    C() { System.out.print("6"); }
}
public class Main {
    public static void main(String[] args) {
        new C();
        new C();
    }
}`,
    answers: ['1423562356'],
    explain: 'static 블록은 클래스 로딩 때 부모→자식 순으로 한 번만 실행돼요. 그 뒤 객체마다 부모 인스턴스 블록·생성자, 자식 인스턴스 블록·생성자 순이에요.',
  },
  {
    id: 'j2-this-super-chain', lang: 'Java', topic: 'Java · this() / super()', prompt: OUTPUT,
    code: String.raw`class A {
    A() { this(5); System.out.print("A"); }
    A(int x) { System.out.print(x); }
}
class B extends A {
    B() { super(); System.out.print("B"); }
    B(int x) { this(); System.out.print(x); }
}
public class Main {
    public static void main(String[] args) {
        new B(7);
    }
}`,
    answers: ['5AB7'],
    explain: 'B(7)→B()→A()→A(5) 순으로 들어가고, 출력은 가장 안쪽부터 5, A, B, 7 순서로 나와요.',
  },
  {
    id: 'j2-ctor-virtual-call', lang: 'Java', topic: 'Java · 생성자에서 오버라이딩 호출', prompt: OUTPUT,
    code: String.raw`class P {
    P() { show(); }
    void show() { System.out.print("P"); }
}
class C extends P {
    int v = 10;
    C() { show(); }
    void show() { System.out.print(v); }
}
public class Main {
    public static void main(String[] args) {
        new C();
    }
}`,
    answers: ['010'],
    explain: '부모 생성자에서 호출한 show()도 C의 것이 실행되는데, 그 시점엔 v가 아직 초기화 전이라 0이에요. 이후 C 생성자에서는 10이 나와요.',
  },
  {
    id: 'j2-abstract-template', lang: 'Java', topic: 'Java · 추상 클래스', prompt: OUTPUT,
    code: String.raw`abstract class Shape {
    abstract int area();
    int twice() { return area() * 2; }
}
class Rect extends Shape {
    int w, h;
    Rect(int w, int h) { this.w = w; this.h = h; }
    int area() { return w * h; }
}
class Sq extends Rect {
    Sq(int s) { super(s, s); }
    int area() { return super.area() + 1; }
}
public class Main {
    public static void main(String[] args) {
        Shape[] arr = { new Rect(2, 3), new Sq(3) };
        int s = 0;
        for (Shape x : arr) s += x.twice();
        System.out.println(s);
    }
}`,
    answers: ['32'],
    explain: 'Rect(2,3)은 6*2=12, Sq(3)은 super.area()가 9라서 (9+1)*2=20이에요. 합은 32예요.',
  },
  {
    id: 'j2-interface-default', lang: 'Java', topic: 'Java · 인터페이스 default', prompt: OUTPUT,
    code: String.raw`interface Greet {
    default String hi() { return "H" + name(); }
    String name();
}
class K implements Greet {
    public String name() { return "K"; }
}
class L extends K {
    public String hi() { return "L" + name(); }
    public String name() { return "l"; }
}
public class Main {
    public static void main(String[] args) {
        Greet[] g = { new K(), new L() };
        for (Greet x : g) System.out.print(x.hi());
    }
}`,
    answers: ['HKLl'],
    explain: 'K는 default 메서드 hi()를 그대로 써서 HK, L은 hi()와 name()을 모두 재정의해서 Ll이에요.',
  },
  {
    id: 'j2-instanceof-count', lang: 'Java', topic: 'Java · instanceof', prompt: OUTPUT,
    code: String.raw`class A {}
class B extends A {}
class C extends A {}
public class Main {
    public static void main(String[] args) {
        A[] arr = { new A(), new B(), new C(), new B() };
        int cnt = 0;
        for (A x : arr) {
            if (x instanceof B) cnt += 1;
            if (x instanceof A) cnt += 10;
        }
        System.out.println(cnt);
    }
}`,
    answers: ['42'],
    explain: '하위 클래스 객체도 instanceof A는 true라서 4개 모두 10씩, B인 것 2개가 1씩 더해져 42예요.',
  },
  {
    id: 'j2-string-pool', lang: 'Java', topic: 'Java · String == / equals', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        String a = "java";
        String b = "java";
        String c = new String("java");
        String d = c.intern();
        System.out.println((a == b) + " " + (a == c) + " " + a.equals(c) + " " + (a == d));
    }
}`,
    answers: ['true false true true'],
    explain: '리터럴은 상수 풀의 같은 객체를 공유하고, new String은 새 객체예요. intern()은 상수 풀의 객체를 돌려줘서 a와 같아요.',
  },
  {
    id: 'j2-string-immutable', lang: 'Java', topic: 'Java · String 불변성', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        String s = "abc";
        s.toUpperCase();
        s.concat("d");
        String t = s.replace('b', 'x');
        System.out.println(s + t);
    }
}`,
    answers: ['abcaxc'],
    explain: 'String 메서드는 원본을 바꾸지 않고 새 문자열을 반환해요. 반환값을 받지 않은 toUpperCase·concat은 효과가 없어요.',
  },
  {
    id: 'j2-stringbuilder-ops', lang: 'Java', topic: 'Java · StringBuilder', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("hello");
        sb.reverse();
        sb.insert(0, 'X');
        sb.deleteCharAt(2);
        sb.append(sb.length());
        System.out.println(sb);
    }
}`,
    answers: ['Xoleh5'],
    explain: 'StringBuilder는 자기 자신을 바꿔요. olleh → Xolleh → 인덱스 2의 l 삭제로 Xoleh → 길이 5를 붙여 Xoleh5예요.',
  },
  {
    id: 'j2-int-division', lang: 'Java', topic: 'Java · 정수 나눗셈', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int a = 7, b = 2;
        double c = a / b;
        double d = (double) a / b;
        int e = -7 / 2;
        int f = -7 % 2;
        System.out.println(c + " " + d + " " + e + " " + f);
    }
}`,
    answers: ['3.0 3.5 -3 -1'],
    explain: 'a/b는 정수 나눗셈 3이 먼저 계산된 뒤 3.0이 돼요. 음수 나눗셈은 0 쪽으로 버리고, 나머지 부호는 왼쪽 피연산자를 따라요.',
  },
  {
    id: 'j2-char-arith', lang: 'Java', topic: 'Java · char 연산', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        char c = 'A';
        c += 2;
        int n = c + 1;
        char d = (char) (c + 1);
        System.out.print(c);
        System.out.print(n);
        System.out.print(d);
        System.out.print('a' + 'b');
        System.out.print("" + 'a' + 'b');
    }
}`,
    answers: ['C68D195ab'],
    explain: "char끼리 더하면 int(97+98=195)가 되고, 앞에 문자열이 있으면 이어 붙이기가 돼요. c+=2는 자동 형변환돼서 'C'예요.",
  },
  {
    id: 'j2-pre-post-inc', lang: 'Java', topic: 'Java · 증감 연산자', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int x = 5;
        int y = x++ + ++x;
        int z = x-- - --x;
        System.out.println(x + " " + y + " " + z);
    }
}`,
    answers: ['5 12 2'],
    explain: 'y = 5 + 7 = 12 (x는 7), z = 7 - 5 = 2 (x는 5)예요. 후위는 현재 값을 쓰고 나서 바꿔요.',
  },
  {
    id: 'j2-short-circuit', lang: 'Java', topic: 'Java · 단락 평가', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int a = 0, b = 0;
        if (a++ > 0 && b++ > 0) { }
        if (a++ > 0 || b++ > 0) { }
        if (a++ > 0 | b++ > 0) { }
        System.out.println(a + " " + b);
    }
}`,
    answers: ['3 1'],
    explain: '&&는 앞이 false면, ||는 앞이 true면 뒤를 평가하지 않아요. 비트 연산자 |는 양쪽을 모두 평가해서 b가 한 번만 증가해요.',
  },
  {
    id: 'j2-finally-after-return', lang: 'Java', topic: 'Java · try-finally와 return', prompt: OUTPUT,
    code: String.raw`public class Main {
    static int f() {
        int x = 1;
        try {
            x = 2;
            return x;
        } finally {
            x = 3;
            System.out.print(x);
        }
    }
    public static void main(String[] args) {
        System.out.print(f());
    }
}`,
    answers: ['32'],
    explain: 'return 값 2는 미리 정해져 있고 finally가 먼저 실행돼 3을 출력해요. finally에서 x를 바꿔도 반환값은 2예요.',
  },
  {
    id: 'j2-finally-return-override', lang: 'Java', topic: 'Java · finally의 return', prompt: OUTPUT,
    code: String.raw`public class Main {
    static int g(int n) {
        try {
            if (n == 0) throw new RuntimeException();
            return 1;
        } catch (Exception e) {
            return 2;
        } finally {
            if (n > 1) return 3;
        }
    }
    public static void main(String[] args) {
        System.out.println(g(0) + "" + g(1) + g(2));
    }
}`,
    answers: ['213'],
    explain: 'g(0)은 catch의 2, g(1)은 try의 1이에요. g(2)는 finally의 return 3이 try의 return을 덮어써요.',
  },
  {
    id: 'j2-custom-exception', lang: 'Java', topic: 'Java · 사용자 정의 예외', prompt: OUTPUT,
    code: String.raw`class MyEx extends Exception {
    int code;
    MyEx(int c) { super("E" + c); code = c; }
}
public class Main {
    static void check(int v) throws MyEx {
        if (v < 0) throw new MyEx(-v);
        System.out.print("ok");
    }
    public static void main(String[] args) {
        int[] vs = { 3, -4, 5 };
        int s = 0;
        for (int v : vs) {
            try {
                check(v);
                s += v;
            } catch (MyEx e) {
                System.out.print(e.getMessage());
                s += e.code * 10;
            }
        }
        System.out.print(s);
    }
}`,
    answers: ['okE4ok48'],
    explain: '-4에서 예외가 나면 s += v는 건너뛰고 catch에서 40을 더해요. 3 + 40 + 5 = 48이에요.',
  },
  {
    id: 'j2-multi-catch-order', lang: 'Java', topic: 'Java · 예외 처리 순서', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int[] arr = new int[3];
        String r = "";
        try {
            arr[1] = 10 / (arr.length - 3);
            r += "A";
        } catch (ArrayIndexOutOfBoundsException e) {
            r += "B";
        } catch (ArithmeticException e) {
            r += "C";
        } catch (Exception e) {
            r += "D";
        } finally {
            r += "E";
        }
        r += "F";
        System.out.println(r);
    }
}`,
    answers: ['CEF'],
    explain: '배열 접근 전에 10/0이 먼저 계산돼 ArithmeticException이 나요. 처리된 뒤 finally와 다음 문장이 실행돼요.',
  },
  {
    id: 'j2-array-param', lang: 'Java', topic: 'Java · 배열 참조 전달', prompt: OUTPUT,
    code: String.raw`public class Main {
    static void m(int[] a, int b) {
        a[0] += 10;
        b += 10;
        a = new int[] { 100 };
    }
    public static void main(String[] args) {
        int[] arr = { 1, 2 };
        int v = 1;
        m(arr, v);
        System.out.println(arr[0] + " " + v);
    }
}`,
    answers: ['11 1'],
    explain: '배열은 참조값이 복사돼서 a[0] 변경은 원본에 반영돼요. 매개변수 a에 새 배열을 대입하거나 b를 바꾸는 건 원본에 영향이 없어요.',
  },
  {
    id: 'j2-array-clone', lang: 'Java', topic: 'Java · 배열 대입과 clone', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int[] a = { 1, 2, 3 };
        int[] b = a;
        int[] c = a.clone();
        b[0] = 9;
        c[1] = 8;
        System.out.println(a[0] + "" + a[1] + a[2] + c[0]);
    }
}`,
    answers: ['9231'],
    explain: 'b는 a와 같은 배열이라 a[0]이 9가 되고, c는 복사본이라 c를 바꿔도 a는 그대로예요. c[0]은 복사 당시 값 1이에요.',
  },
  {
    id: 'j2-jagged-array', lang: 'Java', topic: 'Java · 2차원 가변 배열', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int[][] m = new int[3][];
        for (int i = 0; i < 3; i++) {
            m[i] = new int[i + 1];
            for (int j = 0; j <= i; j++) m[i][j] = i + j;
        }
        int s = 0;
        for (int[] r : m) s += r[r.length - 1];
        System.out.println(s + " " + m[2].length);
    }
}`,
    answers: ['6 3'],
    explain: '각 행의 마지막 값은 0, 2, 4라서 합이 6이고, m[2]의 길이는 3이에요.',
  },
  {
    id: 'j2-2d-diagonal', lang: 'Java', topic: 'Java · 2차원 배열 대각선', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int[][] a = { {1, 2, 3}, {4, 5, 6}, {7, 8, 9} };
        int s = 0;
        for (int i = 0; i < 3; i++)
            for (int j = 0; j < 3; j++)
                if (i == j || i + j == 2) s += a[i][j];
        System.out.println(s);
    }
}`,
    answers: ['25'],
    explain: '두 대각선 1,5,9와 3,5,7을 더하는데 가운데 5는 한 번만 더해져서 25예요.',
  },
  {
    id: 'j2-recursion-calls', lang: 'Java', topic: 'Java · 재귀 호출 횟수', prompt: OUTPUT,
    code: String.raw`public class Main {
    static int cnt = 0;
    static int f(int n) {
        cnt++;
        if (n <= 1) return n;
        return f(n - 1) + f(n - 2);
    }
    public static void main(String[] args) {
        int r = f(5);
        System.out.println(r + " " + cnt);
    }
}`,
    answers: ['5 15'],
    explain: 'f(5)는 피보나치 5예요. 호출 수는 C(n)=1+C(n-1)+C(n-2), C(0)=C(1)=1로 계산하면 15예요.',
  },
  {
    id: 'j2-recursion-print', lang: 'Java', topic: 'Java · 재귀 출력 순서', prompt: OUTPUT,
    code: String.raw`public class Main {
    static void r(int n) {
        if (n == 0) return;
        System.out.print(n);
        r(n - 1);
        System.out.print(n);
    }
    public static void main(String[] args) {
        r(3);
    }
}`,
    answers: ['321123'],
    explain: '재귀 호출 전 출력은 내려가면서 3,2,1, 호출 후 출력은 돌아오면서 1,2,3 순서로 나와요.',
  },
  {
    id: 'j2-static-counter', lang: 'Java', topic: 'Java · static 필드', prompt: OUTPUT,
    code: String.raw`class Cnt {
    static int total = 0;
    int mine = 0;
    Cnt() { total++; mine++; }
}
public class Main {
    public static void main(String[] args) {
        Cnt a = new Cnt();
        Cnt b = new Cnt();
        Cnt c = new Cnt();
        System.out.println(a.mine + " " + a.total + " " + c.mine);
    }
}`,
    answers: ['1 3 1'],
    explain: 'static 필드 total은 모든 객체가 공유해서 3이고, 인스턴스 필드 mine은 객체마다 따로라 1이에요.',
  },
  {
    id: 'j2-generic-max', lang: 'Java', topic: 'Java · 제네릭 메서드', prompt: OUTPUT,
    code: String.raw`public class Main {
    static <T extends Comparable<T>> T max(T[] arr) {
        T m = arr[0];
        for (T x : arr) if (x.compareTo(m) > 0) m = x;
        return m;
    }
    public static void main(String[] args) {
        Integer[] a = { 3, 9, 2 };
        String[] s = { "pear", "apple", "zoo", "kiwi" };
        System.out.println(max(a) + max(s));
    }
}`,
    answers: ['9zoo'],
    explain: 'Integer는 숫자 크기, String은 사전순으로 비교해요. 결과 9와 "zoo"가 문자열로 이어져요.',
  },
  {
    id: 'j2-arraylist-remove', lang: 'Java', topic: 'Java · ArrayList', prompt: OUTPUT,
    code: String.raw`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>();
        for (int i = 1; i <= 5; i++) list.add(i * 10);
        list.remove(1);
        list.remove(Integer.valueOf(40));
        list.add(1, 99);
        list.set(0, list.get(0) + 1);
        System.out.println(list);
    }
}`,
    answers: ['[11, 99, 30, 50]'],
    explain: 'remove(1)은 인덱스 1(20)을, remove(Integer.valueOf(40))은 값 40을 지워요. add(1, 99)는 끼워 넣기예요.',
  },
  {
    id: 'j2-switch-fallthrough', lang: 'Java', topic: 'Java · switch fall-through', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int s = 0;
        for (int i = 1; i <= 4; i++) {
            switch (i) {
                case 1: s += 1;
                case 2: s += 2; break;
                case 3: s += 3;
                default: s += 4;
            }
        }
        System.out.println(s);
    }
}`,
    answers: ['16'],
    explain: 'break가 없으면 아래 case로 계속 내려가요. i=1은 3, i=2는 2, i=3은 7, i=4는 4를 더해 16이에요.',
  },
  {
    id: 'j2-labeled-break', lang: 'Java', topic: 'Java · 레이블 break/continue', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int c = 0;
        outer:
        for (int i = 0; i < 5; i++) {
            for (int j = 0; j < 5; j++) {
                if (j == 3) continue outer;
                if (i == 3) break outer;
                c++;
            }
        }
        System.out.println(c);
    }
}`,
    answers: ['9'],
    explain: 'i=0~2일 때 j=0~2까지 3번씩 세고 바깥 루프로 넘어가요. i=3이 되면 바로 전체 루프를 빠져나가 9예요.',
  },
  {
    id: 'j2-bit-shift', lang: 'Java', topic: 'Java · 시프트 연산', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int a = -16;
        System.out.println((a >> 2) + " " + (a >>> 28) + " " + (5 << 3) + " " + (~5));
    }
}`,
    answers: ['-4 15 40 -6'],
    explain: '>>는 부호를 유지해 -4, >>>는 0을 채워 상위 4비트 1111=15가 돼요. ~5는 -(5+1)=-6이에요.',
  },
  {
    id: 'j2-bitwise-ops', lang: 'Java', topic: 'Java · 비트 연산', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int a = 12, b = 10;
        System.out.println((a & b) + " " + (a | b) + " " + (a ^ b));
    }
}`,
    answers: ['8 14 6'],
    explain: '1100과 1010의 AND는 1000(8), OR는 1110(14), XOR는 0110(6)이에요.',
  },
  {
    id: 'j2-nested-ternary', lang: 'Java', topic: 'Java · 삼항 연산자', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        int a = 5, b = 8;
        int m = a > b ? a : b > 6 ? b * 2 : b;
        String r = (m % 2 == 0) ? "E" : "O";
        System.out.println(m + r);
    }
}`,
    answers: ['16E'],
    explain: '삼항 연산자는 오른쪽부터 묶여서 a>b가 거짓이면 (b>6 ? b*2 : b)를 계산해 16이에요.',
  },
  {
    id: 'j2-integer-cache', lang: 'Java', topic: 'Java · Integer 캐시', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));
    }
}`,
    answers: ['true false true'],
    explain: '-128~127은 캐시된 같은 객체를 써서 ==가 true지만, 128은 새 객체라 ==는 false예요. 값 비교는 equals로 해야 해요.',
  },
  {
    id: 'j2-autobox-equals', lang: 'Java', topic: 'Java · 오토박싱과 equals', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        Integer x = 1000;
        int y = 1000;
        Long z = 1000L;
        System.out.println((x == y) + " " + x.equals(y) + " " + z.equals(1000) + " " + z.equals(1000L));
    }
}`,
    answers: ['true true false true'],
    explain: 'Integer와 int를 ==로 비교하면 언박싱돼서 값 비교예요. Long.equals(1000)은 Integer와 비교라 타입이 달라 false예요.',
  },
  {
    id: 'j2-super-method-chain', lang: 'Java', topic: 'Java · super 메서드 호출', prompt: OUTPUT,
    code: String.raw`class Animal {
    String sound() { return "Me"; }
    String speak() { return sound(); }
}
class Dog extends Animal {
    String sound() { return "Wo"; }
}
class Puppy extends Dog {
    String sound() { return super.sound() + "o"; }
}
public class Main {
    public static void main(String[] args) {
        Animal[] z = { new Animal(), new Dog(), new Puppy() };
        for (Animal x : z) System.out.print(x.speak());
    }
}`,
    answers: ['MeWoWoo'],
    explain: 'speak()는 각 객체의 sound()를 호출해요. Puppy의 super.sound()는 바로 위 Dog의 "Wo"예요.',
  },
  {
    id: 'j2-static-vs-instance', lang: 'Java', topic: 'Java · static vs 인스턴스 변수', prompt: OUTPUT,
    code: String.raw`public class Main {
    static int s = 0;
    int i = 0;
    void inc() { s++; i++; }
    public static void main(String[] args) {
        Main a = new Main();
        Main b = new Main();
        a.inc(); a.inc(); b.inc();
        System.out.println(a.i + " " + b.i + " " + s);
    }
}`,
    answers: ['2 1 3'],
    explain: 'i는 객체마다 따로 세서 a는 2, b는 1이고, static s는 공유돼서 총 호출 수 3이에요.',
  },
  {
    id: 'j2-string-index', lang: 'Java', topic: 'Java · String 메서드', prompt: OUTPUT,
    code: String.raw`public class Main {
    public static void main(String[] args) {
        String s = "Programming";
        System.out.println(s.indexOf('g') + " " + s.lastIndexOf("g") + " "
            + s.substring(3, 7) + " " + s.charAt(s.length() - 1));
    }
}`,
    answers: ['3 10 gram g'],
    explain: '인덱스는 0부터라 첫 g는 3, 마지막 g는 10이에요. substring(3, 7)은 7을 포함하지 않아 gram이에요.',
  },
];

const EMP_TABLE = String.raw`[EMP]
ENO | ENAME  | DEPT | SAL  | MGR
----+--------+------+------+-----
 1  | 김하나 | 영업 | 300  | NULL
 2  | 이둘   | 영업 | 250  | 1
 3  | 박셋   | 개발 | 400  | NULL
 4  | 최넷   | 개발 | 350  | 3
 5  | 정다섯 | 개발 | NULL | 3
 6  | 한여섯 | 인사 | 200  | NULL`;

const DEPT_TABLE = String.raw`[DEPT]
DNAME | LOC
------+-----
영업  | 서울
개발  | 판교
총무  | 부산`;

const EMP_SETUP = `CREATE TABLE EMP (ENO INTEGER, ENAME TEXT, DEPT TEXT, SAL INTEGER, MGR INTEGER);
INSERT INTO EMP VALUES (1,'김하나','영업',300,NULL),(2,'이둘','영업',250,1),(3,'박셋','개발',400,NULL),(4,'최넷','개발',350,3),(5,'정다섯','개발',NULL,3),(6,'한여섯','인사',200,NULL);
CREATE TABLE DEPT (DNAME TEXT, LOC TEXT);
INSERT INTO DEPT VALUES ('영업','서울'),('개발','판교'),('총무','부산');`;

const SET_TABLES = String.raw`[T1]     [T2]
 X        X
---      ---
 1        3
 2        4
 3
 3`;

const SET_SETUP = `CREATE TABLE T1 (X INTEGER);
INSERT INTO T1 VALUES (1),(2),(3),(3);
CREATE TABLE T2 (X INTEGER);
INSERT INTO T2 VALUES (3),(4);`;

// 실행형 SQL 문제: 화면에 보이는 SQL과 실제 실행하는 query를 같은 문자열로 맞춰요.
const run = ({ tables, setup, query, ...rest }) => ({
  ...rest, prompt: SQL_OUTPUT, code: `${tables}\n\n${query}`, setup, query,
});
const blank = ({ code, ...rest }) => ({ ...rest, prompt: SQL_BLANK, code, setup: null, query: null });

const sql = [
  run({
    id: 's2-like-between', topic: 'SQL · LIKE / BETWEEN', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT COUNT(*) FROM EMP\nWHERE ENAME LIKE '%섯'\n   OR SAL BETWEEN 250 AND 300;`,
    answers: ['4'],
    explain: "'%섯'은 섯으로 끝나는 이름(정다섯, 한여섯), BETWEEN은 양 끝 값을 포함해서 300·250도 해당돼요. 총 4명이에요.",
  }),
  run({
    id: 's2-null-compare', topic: 'SQL · NULL 비교', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT COUNT(*) FROM EMP\nWHERE SAL <> 300;`,
    answers: ['4'],
    explain: 'NULL과의 비교 결과는 참이 아니라 UNKNOWN이라 SAL이 NULL인 정다섯은 빠져요. 300이 아닌 값 4개만 세요.',
  }),
  run({
    id: 's2-count-null', topic: 'SQL · COUNT와 NULL', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT COUNT(*), COUNT(SAL), COUNT(MGR)\nFROM EMP;`,
    answers: ['6 5 3', '6, 5, 3'],
    explain: 'COUNT(*)는 모든 행을, COUNT(컬럼)은 NULL이 아닌 값만 세요.',
  }),
  run({
    id: 's2-group-having', topic: 'SQL · GROUP BY / HAVING', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT DEPT, COUNT(*)\nFROM EMP\nGROUP BY DEPT\nHAVING COUNT(*) >= 3;`,
    answers: ['개발 3', '개발, 3'],
    explain: '그룹 조건은 HAVING에 써요. 3명 이상인 부서는 개발(3명)뿐이에요.',
  }),
  run({
    id: 's2-order-by', topic: 'SQL · ORDER BY', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT ENAME FROM EMP\nWHERE SAL >= 300\nORDER BY SAL;`,
    answers: ['김하나 최넷 박셋', '김하나, 최넷, 박셋'],
    explain: 'ORDER BY 기본값은 오름차순(ASC)이에요. 300, 350, 400 순서로 김하나, 최넷, 박셋이에요.',
  }),
  run({
    id: 's2-inner-join', topic: 'SQL · INNER JOIN', tables: `${EMP_TABLE}\n\n${DEPT_TABLE}`, setup: EMP_SETUP,
    query: `SELECT COUNT(*)\nFROM EMP E JOIN DEPT D\n  ON E.DEPT = D.DNAME;`,
    answers: ['5'],
    explain: '내부 조인은 양쪽에 짝이 있는 행만 남아요. 인사 부서 직원은 DEPT에 없어서 빠지고 영업 2명 + 개발 3명이에요.',
  }),
  run({
    id: 's2-left-join-zero', topic: 'SQL · LEFT OUTER JOIN', tables: `${EMP_TABLE}\n\n${DEPT_TABLE}`, setup: EMP_SETUP,
    query: `SELECT D.DNAME, COUNT(E.ENO)\nFROM DEPT D LEFT JOIN EMP E\n  ON D.DNAME = E.DEPT\nGROUP BY D.DNAME\nHAVING COUNT(E.ENO) = 0;`,
    answers: ['총무 0', '총무, 0'],
    explain: 'LEFT JOIN은 왼쪽(DEPT) 행을 모두 남기고 짝이 없으면 NULL로 채워요. COUNT(E.ENO)는 NULL을 세지 않아 총무가 0이에요.',
  }),
  run({
    id: 's2-self-join', topic: 'SQL · SELF JOIN', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT E.ENAME, M.ENAME\nFROM EMP E JOIN EMP M\n  ON E.MGR = M.ENO\nWHERE E.SAL > 300;`,
    answers: ['최넷 박셋', '최넷, 박셋'],
    explain: '같은 테이블을 직원(E)과 관리자(M)로 두 번 써요. 관리자가 있으면서 SAL이 300 초과인 직원은 최넷이고, 관리자는 박셋이에요.',
  }),
  run({
    id: 's2-not-in-null', topic: 'SQL · NOT IN과 NULL', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT COUNT(*) FROM EMP\nWHERE ENO NOT IN (SELECT MGR FROM EMP);`,
    answers: ['0'],
    explain: '서브쿼리 결과에 NULL이 섞여 있으면 NOT IN 비교가 모두 UNKNOWN이 돼서 결과가 0건이에요. 실기 단골 함정이에요.',
  }),
  run({
    id: 's2-exists', topic: 'SQL · EXISTS', tables: `${EMP_TABLE}\n\n${DEPT_TABLE}`, setup: EMP_SETUP,
    query: `SELECT COUNT(*) FROM DEPT D\nWHERE EXISTS (SELECT 1 FROM EMP E\n              WHERE E.DEPT = D.DNAME AND E.SAL >= 300);`,
    answers: ['2'],
    explain: 'EXISTS는 서브쿼리 결과 행이 하나라도 있으면 참이에요. 영업(김하나 300)과 개발은 해당하고 총무는 직원이 없어요.',
  }),
  run({
    id: 's2-scalar-subquery', topic: 'SQL · 스칼라 서브쿼리', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT ENAME FROM EMP\nWHERE SAL > (SELECT AVG(SAL) FROM EMP)\nORDER BY ENO;`,
    answers: ['박셋 최넷', '박셋, 최넷'],
    explain: 'AVG는 NULL을 빼고 5명으로 나눠서 1500/5 = 300이에요. 300보다 큰 사람은 박셋(400), 최넷(350)이에요.',
  }),
  run({
    id: 's2-union', topic: 'SQL · UNION', tables: SET_TABLES, setup: SET_SETUP,
    query: `SELECT COUNT(*) FROM (\n  SELECT X FROM T1\n  UNION\n  SELECT X FROM T2\n);`,
    answers: ['4'],
    explain: 'UNION은 중복을 제거해서 {1, 2, 3, 4} 4건이에요. UNION ALL이었다면 6건이에요.',
  }),
  run({
    id: 's2-intersect', topic: 'SQL · INTERSECT', tables: SET_TABLES, setup: SET_SETUP,
    query: `SELECT COUNT(*) FROM (\n  SELECT X FROM T1\n  INTERSECT\n  SELECT X FROM T2\n);`,
    answers: ['1'],
    explain: 'INTERSECT는 양쪽에 모두 있는 값을 중복 없이 돌려줘요. 공통 값은 3 하나예요.',
  }),
  run({
    id: 's2-except', topic: 'SQL · EXCEPT(MINUS)', tables: SET_TABLES, setup: SET_SETUP,
    query: `SELECT SUM(X) FROM (\n  SELECT X FROM T1\n  EXCEPT\n  SELECT X FROM T2\n);`,
    answers: ['3'],
    explain: 'EXCEPT(오라클은 MINUS)는 T1에만 있는 값을 중복 없이 남겨서 {1, 2}, 합은 3이에요.',
  }),
  run({
    id: 's2-update-null', topic: 'SQL · UPDATE', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `UPDATE EMP SET SAL = SAL + 50 WHERE DEPT = '개발';\nSELECT SUM(SAL) FROM EMP WHERE DEPT = '개발';`,
    answers: ['850'],
    explain: 'NULL + 50은 여전히 NULL이에요. 450 + 400 = 850이고, SUM은 NULL을 무시해요.',
  }),
  run({
    id: 's2-delete', topic: 'SQL · DELETE', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `DELETE FROM EMP WHERE SAL < 300;\nSELECT COUNT(*) FROM EMP;`,
    answers: ['4'],
    explain: 'SAL < 300인 이둘(250), 한여섯(200)만 삭제돼요. SAL이 NULL인 행은 조건이 UNKNOWN이라 삭제되지 않아요.',
  }),
  run({
    id: 's2-distinct-count', topic: 'SQL · DISTINCT', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT COUNT(DISTINCT DEPT), COUNT(DISTINCT MGR)\nFROM EMP;`,
    answers: ['3 2', '3, 2'],
    explain: '부서는 영업·개발·인사 3종류, MGR은 NULL을 빼면 1과 3 두 종류예요.',
  }),
  run({
    id: 's2-case-when', topic: 'SQL · CASE WHEN', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `SELECT SUM(CASE WHEN SAL >= 300 THEN 1 ELSE 0 END),\n       SUM(CASE WHEN SAL IS NULL THEN 1 ELSE 0 END)\nFROM EMP;`,
    answers: ['3 1', '3, 1'],
    explain: 'SAL >= 300은 300, 400, 350 세 명이에요. NULL은 비교가 거짓으로 처리돼 ELSE 0이 되고, IS NULL로만 잡혀요.',
  }),
  run({
    id: 's2-view', topic: 'SQL · VIEW', tables: EMP_TABLE, setup: EMP_SETUP,
    query: `CREATE VIEW V_DEV AS\n  SELECT ENO, ENAME, SAL FROM EMP WHERE DEPT = '개발';\nINSERT INTO EMP VALUES (7, '윤일곱', '개발', 500, 3);\nSELECT COUNT(*), MAX(SAL) FROM V_DEV;`,
    answers: ['4 500', '4, 500'],
    explain: '뷰는 데이터를 따로 저장하지 않는 가상 테이블이라 기본 테이블에 추가한 행이 바로 반영돼요.',
  }),
  blank({
    id: 's2-blank-having', topic: 'SQL · 빈칸 HAVING',
    code: String.raw`-- 부서별 평균 급여가 300 이상인 부서만 조회
SELECT DEPT, AVG(SAL)
FROM EMP
GROUP BY DEPT
(    ) AVG(SAL) >= 300;`,
    answers: ['HAVING'],
    explain: '그룹에 대한 조건은 WHERE가 아니라 HAVING에 써요.',
  }),
  blank({
    id: 's2-blank-distinct', topic: 'SQL · 빈칸 DISTINCT',
    code: String.raw`-- 중복을 제거한 부서 목록 조회
SELECT (    ) DEPT
FROM EMP;`,
    answers: ['DISTINCT'],
    explain: 'SELECT 뒤에 DISTINCT를 쓰면 중복 행을 한 번만 보여줘요.',
  }),
  blank({
    id: 's2-blank-cascade', topic: 'SQL · 빈칸 ON DELETE CASCADE',
    code: String.raw`-- 부모(DEPT) 행이 삭제되면 참조하는 자식(EMP) 행도 함께 삭제
CREATE TABLE EMP (
    ENO   INT PRIMARY KEY,
    ENAME VARCHAR(20),
    DEPT  VARCHAR(10),
    FOREIGN KEY (DEPT) REFERENCES DEPT(DNAME)
        (    )
);`,
    answers: ['ON DELETE CASCADE'],
    explain: '참조 무결성 옵션 중 ON DELETE CASCADE는 부모 삭제 시 자식도 연쇄 삭제해요.',
  }),
  blank({
    id: 's2-blank-check', topic: 'SQL · 빈칸 CHECK',
    code: String.raw`-- 급여는 0 이상이어야 한다는 제약조건
CREATE TABLE EMP (
    ENO INT PRIMARY KEY,
    SAL INT (    ) (SAL >= 0)
);`,
    answers: ['CHECK'],
    explain: '값의 범위·조건을 제한하는 제약조건은 CHECK예요.',
  }),
  blank({
    id: 's2-blank-alter', topic: 'SQL · 빈칸 ALTER',
    code: String.raw`-- EMP 테이블에 PHONE 컬럼 추가
(    ) TABLE EMP ADD PHONE VARCHAR(20);`,
    answers: ['ALTER'],
    explain: '이미 있는 테이블의 구조를 바꾸는 DDL은 ALTER TABLE이에요.',
  }),
  blank({
    id: 's2-blank-union-all', topic: 'SQL · 빈칸 UNION ALL',
    code: String.raw`-- 두 결과를 중복 제거 없이 모두 합쳐서 조회
SELECT X FROM T1
(    )
SELECT X FROM T2;`,
    answers: ['UNION ALL'],
    explain: 'UNION은 중복을 제거하고, UNION ALL은 중복을 포함해 모두 합쳐요.',
  }),
];

export const CODE_JAVA_SQL = [...java, ...sql];
