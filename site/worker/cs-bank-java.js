// CS 면접 하루 한 문제 — Java / Spring / JPA 문제 은행 (자체 작성)
// 채점: NFKC + 소문자 + 공백 및 일부 기호 제거 후 answers 중 하나와 정확히 일치

export const CS_JAVA = [
  // ───────────────────────── Java · JVM / 메모리 ─────────────────────────
  {
    id: 'java-jvm-heap',
    topic: 'Java · JVM 메모리',
    prompt: '다음 설명에 해당하는 JVM 메모리 영역의 이름을 쓰시오.',
    code: 'new 키워드로 생성된 객체(인스턴스)와 배열이 저장되며, 모든 스레드가 공유하고 가비지 컬렉션(GC)의 주요 대상이 되는 영역이다.',
    answers: ['힙', 'Heap', '힙 영역', 'Heap Area', '힙 메모리'],
    explain: '객체 인스턴스와 배열은 힙에 할당되고, 더 이상 참조되지 않으면 GC가 회수합니다. 스택은 스레드마다 따로 있지만 힙은 모든 스레드가 공유합니다.\n면접 답변: 힙은 new로 생성한 객체와 배열이 저장되는 영역으로 모든 스레드가 공유합니다. 참조가 끊긴 객체는 GC가 정리하며, 내부적으로 Young/Old 영역으로 나뉘어 관리됩니다.\n꼬리 질문: 힙이 스레드 간 공유되기 때문에 생기는 문제는? (동시성 문제, 동기화 필요)'
  },
  {
    id: 'java-jvm-stack',
    topic: 'Java · JVM 메모리',
    prompt: '다음 설명에 해당하는 JVM 메모리 영역의 이름을 쓰시오.',
    code: '스레드마다 하나씩 생성되며, 메서드가 호출될 때마다 프레임이 쌓이고 그 안에 지역 변수, 매개변수, 연산 중간값이 저장된다. 메서드가 끝나면 프레임이 제거된다. 재귀가 너무 깊으면 StackOverflowError가 발생한다.',
    answers: ['스택', 'Stack', '스택 영역', 'JVM 스택', 'JVM Stack', 'Stack Area'],
    explain: '메서드 호출 단위로 스택 프레임이 쌓이는 곳은 JVM 스택입니다. 스레드마다 독립적이므로 지역 변수는 기본적으로 스레드 안전합니다.\n면접 답변: 스택 영역은 스레드마다 생성되고 메서드 호출 시 프레임이 push, 종료 시 pop 됩니다. 지역 변수와 매개변수, 객체의 참조값이 저장되며 실제 객체는 힙에 있습니다.\n꼬리 질문: 지역 변수가 스레드 안전한 이유는? (각 스레드가 자기 스택을 갖기 때문)'
  },
  {
    id: 'java-jvm-metaspace',
    topic: 'Java · JVM 메모리',
    prompt: '다음 설명에 해당하는 영역의 이름을 쓰시오.',
    code: 'Java 8부터 PermGen(영구 세대)을 대체한 영역으로, 클래스 메타데이터(클래스 구조, 메서드 정보 등)를 힙이 아닌 네이티브 메모리에 저장한다.',
    answers: ['Metaspace', '메타스페이스', '메타 스페이스'],
    explain: 'Java 8에서 PermGen이 제거되고 Metaspace가 도입되었습니다. 네이티브 메모리를 사용하므로 크기가 자동으로 늘어날 수 있어 PermGen OOM 문제가 줄었습니다.\n면접 답변: Metaspace는 클래스 메타데이터를 저장하는 영역으로 Java 8부터 PermGen을 대체했습니다. 힙이 아닌 네이티브 메모리를 사용해 크기가 동적으로 조절됩니다.\n꼬리 질문: 논리적으로 Metaspace는 JVM 메모리 구조에서 어떤 영역에 해당하나? (메서드 영역)'
  },
  {
    id: 'java-gc',
    topic: 'Java · GC',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: '프로그래머가 직접 메모리를 해제하지 않아도, JVM이 힙에서 더 이상 도달할 수 없는(참조되지 않는) 객체를 찾아 자동으로 메모리를 회수하는 기능.',
    answers: ['가비지 컬렉션', 'GC', 'Garbage Collection', '가비지 컬렉터', 'Garbage Collector', '가비지컬렉션'],
    explain: '참조가 끊긴 객체를 자동으로 회수하는 것이 가비지 컬렉션입니다. GC Root에서 도달 가능한지(Reachability)로 살아있는 객체를 판단합니다.\n면접 답변: GC는 힙에서 더 이상 참조되지 않는 객체를 찾아 자동으로 메모리를 회수하는 기능입니다. GC Root부터 참조를 따라가 도달할 수 없는 객체를 Mark하고 Sweep하는 방식이 기본입니다.\n꼬리 질문: GC Root가 될 수 있는 것은? (스택의 지역 변수, static 변수, JNI 참조 등)'
  },
  {
    id: 'java-gc-stw',
    topic: 'Java · GC',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: 'GC를 수행하기 위해 JVM이 GC 스레드를 제외한 모든 애플리케이션 스레드의 실행을 멈추는 현상. GC 튜닝은 보통 이 시간을 줄이는 것을 목표로 한다.',
    answers: ['Stop-The-World', 'Stop The World', 'STW', '스톱 더 월드', 'stoptheworld'],
    explain: 'GC 중 애플리케이션 스레드가 모두 멈추는 것을 Stop-The-World라고 합니다. 이 시간이 길면 응답 지연이 발생합니다.\n면접 답변: Stop-The-World는 GC 실행을 위해 애플리케이션 스레드가 전부 멈추는 현상입니다. 대부분의 GC 튜닝은 이 정지 시간을 줄이는 데 초점을 둡니다.\n꼬리 질문: STW 시간을 줄이기 위해 나온 GC는? (G1, ZGC 등)'
  },
  {
    id: 'java-gc-minor',
    topic: 'Java · GC',
    prompt: '다음 설명에 해당하는 GC의 이름을 쓰시오.',
    code: '새로 생성된 객체가 할당되는 Young 영역(Eden, Survivor)에서 발생하는 GC로, 대부분의 객체가 금방 죽는다는 가설에 기반해 자주, 빠르게 수행된다.',
    answers: ['Minor GC', '마이너 GC', 'Young GC', 'minorgc'],
    explain: 'Young 영역 대상 GC는 Minor GC, Old 영역(또는 전체) 대상은 Major GC/Full GC입니다. Weak Generational Hypothesis 때문에 영역을 나눕니다.\n면접 답변: Minor GC는 Young 영역에서 발생하는 GC로, Eden이 가득 차면 살아남은 객체를 Survivor로 옮깁니다. 여러 번 살아남은 객체는 Old 영역으로 승격(Promotion)되고, Old 영역의 GC는 Major GC라고 합니다.\n꼬리 질문: 힙을 Young/Old로 나누는 이유는? (대부분의 객체는 금방 죽는다는 약한 세대 가설)'
  },

  // ───────────────────────── Java · String ─────────────────────────
  {
    id: 'java-string-eq-output',
    topic: 'Java · String',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`String a = "hello";
String b = "hello";
String c = new String("hello");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));`,
    answers: ['true false true'],
    explain: '문자열 리터럴은 String Pool에서 같은 객체를 공유하므로 a == b는 true입니다. new String은 힙에 새 객체를 만들어 a == c는 false이고, equals는 내용을 비교하므로 true입니다.\n면접 답변: ==는 참조(주소)를 비교하고 equals는 값을 비교합니다. 리터럴은 String Pool에서 재사용되지만 new String은 매번 새 객체를 만들기 때문에 ==가 false가 됩니다. 그래서 문자열 비교는 항상 equals를 써야 합니다.\n꼬리 질문: c.intern()을 호출하면 a == c.intern()은? (true)'
  },
  {
    id: 'java-string-pool',
    topic: 'Java · String',
    prompt: '다음 설명에 해당하는 메모리 공간의 이름을 쓰시오.',
    code: '"abc" 처럼 문자열 리터럴로 생성한 String 객체를 저장해 두었다가, 같은 내용의 리터럴이 다시 나오면 새 객체를 만들지 않고 기존 객체의 참조를 재사용하는 공간. Java 7부터 힙 영역에 위치한다.',
    answers: ['String Pool', 'String Constant Pool', '문자열 상수 풀', '스트링 풀', '문자열 풀', '스트링 상수 풀', 'String 상수 풀'],
    explain: '문자열 리터럴은 String Constant Pool에 저장되어 재사용됩니다. String이 불변이기 때문에 안전하게 공유할 수 있습니다.\n면접 답변: String Pool은 문자열 리터럴을 캐싱해 같은 값이면 같은 객체를 재사용하는 공간으로, Java 7부터 힙에 있습니다. String이 불변이라 여러 곳에서 공유해도 안전하기 때문에 가능한 구조입니다.'
  },
  {
    id: 'java-string-immutable-output',
    topic: 'Java · String',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`String s = "java";
s.toUpperCase();
s.concat("!");
System.out.println(s);`,
    answers: ['java'],
    explain: 'String은 불변이라 toUpperCase(), concat()은 새 String을 반환할 뿐 원본을 바꾸지 않습니다. 반환값을 받지 않았으므로 s는 그대로 "java"입니다.\n면접 답변: String은 불변 객체라서 변경 메서드를 호출해도 원본은 바뀌지 않고 새 객체가 반환됩니다. 결과를 쓰려면 s = s.toUpperCase()처럼 다시 대입해야 합니다.\n꼬리 질문: String을 불변으로 설계한 이유는? (String Pool 공유, 스레드 안전, 해시코드 캐싱, 보안)'
  },
  {
    id: 'java-stringbuilder-output',
    topic: 'Java · String',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`StringBuilder sb = new StringBuilder("a");
StringBuilder sb2 = sb;
sb2.append("b");

String s = "a";
String s2 = s;
s2 += "b";

System.out.println(sb + " " + s);`,
    answers: ['ab a'],
    explain: 'sb와 sb2는 같은 가변 객체를 가리키므로 append 결과가 sb에도 보여 "ab"입니다. String은 불변이라 s2 += "b"는 s2가 새 객체를 가리키게 할 뿐 s는 "a" 그대로입니다.\n면접 답변: StringBuilder는 가변 객체라 같은 참조를 공유하면 변경이 모두에게 보이고, String은 불변이라 += 연산 시 새 객체가 만들어집니다. 그래서 반복문에서 문자열을 이어 붙일 때는 StringBuilder를 써야 불필요한 객체 생성을 줄일 수 있습니다.'
  },
  {
    id: 'java-stringbuffer',
    topic: 'Java · String',
    prompt: 'StringBuilder와 StringBuffer 중, 메서드에 synchronized가 적용되어 멀티스레드 환경에서 안전한(thread-safe) 클래스는?',
    code: '두 클래스 모두 가변(mutable) 문자열을 다루며 append, insert, reverse 등의 메서드를 제공한다. 하나는 동기화를 지원하고, 다른 하나는 동기화가 없어 단일 스레드에서 더 빠르다.',
    answers: ['StringBuffer', '스트링버퍼'],
    explain: 'StringBuffer는 주요 메서드가 synchronized로 동기화되어 thread-safe하고, StringBuilder는 동기화가 없어 단일 스레드에서 더 빠릅니다.\n면접 답변: String은 불변, StringBuilder와 StringBuffer는 가변입니다. StringBuffer는 동기화를 지원해 멀티스레드에 안전하고, StringBuilder는 동기화가 없어 단일 스레드 환경에서 성능이 더 좋습니다.'
  },
  {
    id: 'java-string-concat-output',
    topic: 'Java · String',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`System.out.println(1 + 2 + "3" + 4 + 5);`,
    answers: ['3345'],
    explain: '+ 연산은 왼쪽부터 계산됩니다. 1 + 2 = 3(정수), 3 + "3" = "33"(문자열), 이후 "33" + 4 = "334", "334" + 5 = "3345"가 됩니다.\n면접 답변: 문자열이 한 번 등장하면 그 이후의 + 는 모두 문자열 연결로 처리됩니다. 그 전까지는 숫자 덧셈이므로 1 + 2가 먼저 3이 됩니다.'
  },

  // ───────────────────────── Java · 객체 / OOP ─────────────────────────
  {
    id: 'java-hashcode',
    topic: 'Java · Object',
    prompt: 'equals()를 재정의할 때 반드시 함께 재정의해야 하는 Object의 메서드 이름을 쓰시오.',
    code: '이 메서드를 함께 재정의하지 않으면, equals로는 같다고 판단되는 두 객체가 HashMap, HashSet에서 서로 다른 버킷에 저장되어 중복 제거나 조회가 제대로 동작하지 않는다.',
    answers: ['hashCode', 'hashCode()', '해시코드'],
    explain: 'equals가 true인 두 객체는 hashCode도 같아야 한다는 규약이 있습니다. 해시 기반 컬렉션은 hashCode로 버킷을 먼저 찾고 equals로 비교하기 때문입니다.\n면접 답변: 해시 기반 컬렉션은 hashCode로 버킷을 찾은 뒤 equals로 동등성을 비교합니다. equals만 재정의하면 같은 객체가 다른 버킷에 들어가 HashSet 중복 제거, HashMap 조회가 실패하므로 hashCode도 함께 재정의해야 합니다.\n꼬리 질문: hashCode가 같으면 equals도 반드시 true인가? (아니다, 해시 충돌 가능)'
  },
  {
    id: 'java-hashset-record-output',
    topic: 'Java · Object',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
}
record PointR(int x, int y) {}

Set<Point> s1 = new HashSet<>();
s1.add(new Point(1, 2));
s1.add(new Point(1, 2));

Set<PointR> s2 = new HashSet<>();
s2.add(new PointR(1, 2));
s2.add(new PointR(1, 2));

System.out.println(s1.size() + " " + s2.size());`,
    answers: ['2 1'],
    explain: 'Point는 equals/hashCode를 재정의하지 않아 Object의 기본 구현(참조 비교)을 쓰므로 두 객체가 다르게 취급되어 2개입니다. record는 모든 필드 기반의 equals/hashCode를 자동 생성하므로 1개입니다.\n면접 답변: HashSet은 hashCode와 equals로 중복을 판단하는데, 재정의하지 않으면 주소 기반으로 비교해 값이 같아도 다른 객체로 봅니다. record는 equals, hashCode, toString을 자동으로 만들어 주기 때문에 값이 같으면 같은 객체로 취급됩니다.'
  },
  {
    id: 'java-immutable',
    topic: 'Java · OOP',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: '생성된 이후에는 내부 상태를 바꿀 수 없는 객체. 모든 필드를 private final로 선언하고, setter를 제공하지 않으며, 가변 객체 필드는 방어적 복사를 한다. String, Integer, LocalDate 등이 대표적인 예이다.',
    answers: ['불변 객체', 'Immutable Object', '불변객체', '불변', 'Immutable', '이뮤터블'],
    explain: '생성 후 상태가 바뀌지 않는 객체를 불변 객체라고 합니다.\n면접 답변: 불변 객체는 생성 후 상태가 변하지 않는 객체로, 여러 스레드가 동시에 접근해도 동기화 없이 안전하고 값을 예측하기 쉽습니다. 필드를 final로 두고 setter를 없애며, 리스트 같은 가변 필드는 방어적 복사나 unmodifiable로 감싸 만듭니다.\n꼬리 질문: final 필드에 List를 담으면 불변인가? (참조만 고정될 뿐 리스트 내용은 변경 가능)'
  },
  {
    id: 'java-final',
    topic: 'Java · 키워드',
    prompt: '다음 세 가지 용도를 모두 가진 자바 키워드를 쓰시오.',
    code: '1) 변수에 붙이면 값을 한 번만 할당할 수 있다.\n2) 메서드에 붙이면 하위 클래스에서 오버라이딩할 수 없다.\n3) 클래스에 붙이면 상속할 수 없다. (예: String 클래스)',
    answers: ['final'],
    explain: 'final은 변수 재할당, 메서드 오버라이딩, 클래스 상속을 각각 금지합니다.\n면접 답변: final은 변수에 쓰면 재할당 금지, 메서드에 쓰면 오버라이딩 금지, 클래스에 쓰면 상속 금지입니다. 참조 변수에 final을 붙여도 참조 대상 객체의 내부 상태는 바뀔 수 있다는 점을 주의해야 합니다.\n꼬리 질문: final, finally, finalize의 차이는?'
  },
  {
    id: 'java-static',
    topic: 'Java · 키워드',
    prompt: '다음 설명에 해당하는 자바 키워드를 쓰시오.',
    code: '이 키워드가 붙은 필드는 인스턴스마다 생기지 않고 클래스당 하나만 존재하여 모든 인스턴스가 공유한다. 이 키워드가 붙은 메서드는 객체를 생성하지 않고 클래스명으로 호출할 수 있으며, 내부에서 인스턴스 필드를 직접 사용할 수 없다.',
    answers: ['static', '스태틱'],
    explain: 'static 멤버는 클래스 로딩 시 메서드 영역에 하나만 생성되어 모든 인스턴스가 공유합니다.\n면접 답변: static은 인스턴스가 아니라 클래스에 속하는 멤버를 만들 때 씁니다. 객체 생성 없이 사용할 수 있지만, 공유 상태가 되므로 멀티스레드 환경에서 static 가변 필드는 동시성 문제를 일으킬 수 있습니다.\n꼬리 질문: static 메서드에서 인스턴스 변수를 못 쓰는 이유는? (객체 없이 호출될 수 있어서 this가 없음)'
  },
  {
    id: 'java-init-order-output',
    topic: 'Java · 클래스 초기화',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`class A {
    static { System.out.print("S "); }
    { System.out.print("I "); }
    A() { System.out.print("C "); }
}

// main
new A();
new A();`,
    answers: ['S I C I C'],
    explain: 'static 블록은 클래스가 처음 로딩될 때 한 번만 실행됩니다. 인스턴스 초기화 블록은 객체를 만들 때마다 생성자 본문보다 먼저 실행됩니다. 따라서 S I C I C가 출력됩니다.\n면접 답변: 클래스 로딩 시 static 초기화가 한 번 수행되고, 객체를 생성할 때마다 인스턴스 초기화 블록, 생성자 순으로 실행됩니다.'
  },
  {
    id: 'java-overloading',
    topic: 'Java · OOP',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: '한 클래스 안에서 같은 이름의 메서드를 매개변수의 개수나 타입을 다르게 하여 여러 개 정의하는 것. 반환 타입만 다른 것으로는 성립하지 않는다. 예: println(int), println(String)',
    answers: ['오버로딩', 'Overloading', '메서드 오버로딩', 'Method Overloading'],
    explain: '같은 이름, 다른 매개변수 목록으로 메서드를 여러 개 정의하는 것이 오버로딩이며, 컴파일 시점에 호출할 메서드가 결정됩니다.\n면접 답변: 오버로딩은 같은 클래스에서 이름은 같고 매개변수의 타입이나 개수가 다른 메서드를 정의하는 것이고, 오버라이딩은 상속 관계에서 부모 메서드를 같은 시그니처로 재정의하는 것입니다. 오버로딩은 컴파일 타임, 오버라이딩은 런타임에 호출 대상이 결정됩니다.'
  },
  {
    id: 'java-static-hiding-output',
    topic: 'Java · OOP',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`class Parent {
    static String hello() { return "P"; }
    String hi() { return "P"; }
}
class Child extends Parent {
    static String hello() { return "C"; }
    @Override String hi() { return "C"; }
}

// main
Parent p = new Child();
System.out.println(p.hello() + p.hi());`,
    answers: ['PC'],
    explain: 'static 메서드는 오버라이딩되지 않고 숨겨질(hiding) 뿐이라 참조 변수 타입(Parent) 기준으로 호출되어 "P"입니다. 인스턴스 메서드 hi()는 오버라이딩되어 실제 객체(Child)의 메서드가 호출되어 "C"입니다.\n면접 답변: 인스턴스 메서드는 런타임의 실제 객체 타입으로 동적 바인딩되지만, static 메서드는 컴파일 타임에 선언 타입으로 정적 바인딩됩니다. 그래서 static 메서드는 오버라이딩이 아니라 하이딩이라고 부릅니다.'
  },
  {
    id: 'java-field-hiding-output',
    topic: 'Java · OOP',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`class P {
    String name = "P";
    String getName() { return name; }
}
class C extends P {
    String name = "C";
    @Override String getName() { return name; }
}

// main
P p = new C();
System.out.println(p.name + " " + p.getName());`,
    answers: ['P C'],
    explain: '필드는 다형성이 적용되지 않아 참조 변수 타입(P)의 필드가 사용되어 p.name은 "P"입니다. 메서드는 오버라이딩되어 C의 getName()이 호출되고, 그 안의 name은 C의 필드이므로 "C"입니다.\n면접 답변: 다형성은 메서드에만 적용되고 필드는 선언된 참조 타입 기준으로 접근됩니다. 그래서 필드는 private으로 감추고 getter 메서드로 접근하는 것이 안전합니다.'
  },
  {
    id: 'java-interface-multi',
    topic: 'Java · OOP',
    prompt: '추상 클래스와 인터페이스 중, 한 클래스가 여러 개를 동시에 상속(구현)할 수 있는 것은?',
    code: '추상 클래스: 생성자와 인스턴스 필드를 가질 수 있고, extends로 상속한다.\n인터페이스: 상수와 추상 메서드(및 default/static 메서드)를 가지며, implements로 구현한다.\n자바 클래스는 둘 중 하나만 여러 개를 동시에 가질 수 있다.',
    answers: ['인터페이스', 'Interface'],
    explain: '자바 클래스는 단일 상속만 가능하므로 추상 클래스는 하나만 extends할 수 있고, 인터페이스는 여러 개를 implements할 수 있습니다.\n면접 답변: 추상 클래스는 공통 상태와 구현을 공유하는 is-a 관계에 적합하고 단일 상속만 됩니다. 인터페이스는 할 수 있는 역할(can-do)을 정의하는 규약으로 다중 구현이 가능해 결합도를 낮추는 데 유리합니다.\n꼬리 질문: 그럼 언제 추상 클래스를 쓰나? (공통 필드나 생성자, 공통 구현이 필요할 때)'
  },
  {
    id: 'java-call-by-value-output',
    topic: 'Java · 메서드',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`static void change(int[] arr, int x) {
    arr[0] = 100;
    x = 100;
    arr = new int[]{999};
}

public static void main(String[] args) {
    int[] arr = {1};
    int x = 1;
    change(arr, x);
    System.out.println(arr[0] + " " + x);
}`,
    answers: ['100 1'],
    explain: '자바는 항상 값에 의한 호출(Call by Value)입니다. 배열은 참조값이 복사되어 넘어가므로 arr[0] = 100은 원본 배열을 바꿉니다. 하지만 x는 값 복사라 원본에 영향이 없고, arr = new int[]는 복사된 참조 변수만 바꿀 뿐이라 원본은 그대로입니다.\n면접 답변: 자바는 Call by Value만 지원하며, 참조 타입은 참조값(주소)을 복사해서 넘깁니다. 그래서 객체 내부 상태는 바꿀 수 있지만, 매개변수에 새 객체를 대입해도 호출한 쪽의 변수는 바뀌지 않습니다.'
  },

  // ───────────────────────── Java · 제네릭 / 박싱 ─────────────────────────
  {
    id: 'java-type-erasure',
    topic: 'Java · 제네릭',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: '제네릭 타입 정보는 컴파일 시점의 타입 검사에만 쓰이고, 컴파일 후 바이트코드에서는 제거되어 Object(또는 상한 타입)로 바뀐다. 그래서 런타임에 List<String>과 List<Integer>는 같은 클래스이고, new T()나 instanceof List<String>을 쓸 수 없다.',
    answers: ['타입 소거', 'Type Erasure', '타입 이레이저', '타입소거'],
    explain: '컴파일 후 제네릭 타입 정보가 지워지는 것을 타입 소거라고 합니다. 제네릭 도입 전 코드와의 하위 호환성을 위해서입니다.\n면접 답변: 타입 소거는 제네릭 타입 정보가 컴파일 이후 제거되는 것으로, 하위 호환성을 위해 도입되었습니다. 그래서 런타임에는 제네릭 타입을 알 수 없고, 제네릭 배열 생성이나 new T()가 불가능합니다.'
  },
  {
    id: 'java-integer-cache-output',
    topic: 'Java · 오토박싱',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println((a == b) + " " + (c == d));`,
    answers: ['true false'],
    explain: '오토박싱은 Integer.valueOf()를 사용하는데, -128~127 범위는 캐시된 같은 객체를 반환합니다. 127은 같은 객체라 true, 128은 매번 새 객체라 ==가 false입니다.\n면접 답변: Integer는 -128부터 127까지를 캐싱하기 때문에 그 범위에서는 ==가 우연히 true가 됩니다. 래퍼 타입은 참조 타입이므로 값 비교는 반드시 equals를 사용해야 합니다.\n꼬리 질문: Integer 변수가 null일 때 int로 언박싱하면? (NullPointerException)'
  },

  // ───────────────────────── Java · 컬렉션 ─────────────────────────
  {
    id: 'java-arraylist-get',
    topic: 'Java · 컬렉션',
    prompt: 'ArrayList에서 인덱스로 원소를 조회하는 get(i) 연산의 시간 복잡도를 Big-O로 쓰시오.',
    code: 'ArrayList는 내부적으로 배열을 사용하고, LinkedList는 노드들이 앞뒤 참조로 연결된 이중 연결 리스트를 사용한다. (LinkedList의 get(i)는 O(n))',
    answers: ['O(1)', '1', '상수 시간', 'O1'],
    explain: 'ArrayList는 배열 기반이라 인덱스로 주소를 바로 계산할 수 있어 O(1)입니다. LinkedList는 처음부터 노드를 따라가야 해서 O(n)입니다.\n면접 답변: ArrayList는 배열 기반이라 인덱스 조회가 O(1)이지만, 중간 삽입/삭제는 원소 이동이 필요해 O(n)입니다. LinkedList는 조회가 O(n)이지만 노드 위치를 알고 있다면 삽입/삭제는 O(1)이라, 실무에서는 대부분 ArrayList를 씁니다.\n꼬리 질문: ArrayList가 꽉 차면? (약 1.5배 크기의 새 배열로 복사)'
  },
  {
    id: 'java-hashmap-treeify',
    topic: 'Java · 컬렉션',
    prompt: 'Java 8 HashMap에서 한 버킷의 충돌 노드가 일정 개수(8개) 이상이 되면, 연결 리스트를 어떤 자료구조로 바꾸는가?',
    code: 'HashMap은 배열(버킷) + 연결 리스트로 충돌을 처리한다. 한 버킷에 노드가 많이 몰리면 조회가 O(n)으로 느려지므로, Java 8부터는 이를 O(log n)으로 탐색할 수 있는 자료구조로 변환한다.',
    answers: ['레드블랙 트리', 'Red-Black Tree', 'Red Black Tree', '레드-블랙 트리', 'RB Tree', 'RB트리', 'RB-Tree', '레드블랙트리'],
    explain: '버킷의 노드 수가 TREEIFY_THRESHOLD(8) 이상이고 테이블 크기가 64 이상이면 연결 리스트를 레드블랙 트리(TreeNode)로 바꿉니다.\n면접 답변: HashMap은 해시값으로 버킷 인덱스를 정하고, 충돌 시 체이닝으로 연결 리스트에 저장합니다. Java 8부터는 한 버킷의 노드가 8개 이상이면 레드블랙 트리로 바꿔 최악의 조회를 O(n)에서 O(log n)으로 개선했습니다.'
  },
  {
    id: 'java-concurrenthashmap',
    topic: 'Java · 컬렉션',
    prompt: '다음 설명에 해당하는 클래스 이름을 쓰시오.',
    code: '멀티스레드 환경에서 안전한 Map 구현체. Hashtable이나 Collections.synchronizedMap처럼 맵 전체에 락을 거는 대신, 버킷 단위로 CAS 연산과 부분 락을 사용해 동시성 성능이 높다. null 키와 null 값을 허용하지 않는다.',
    answers: ['ConcurrentHashMap', '컨커런트해시맵', '컨커런트 해시맵'],
    explain: 'ConcurrentHashMap은 전체 락 대신 버킷 단위의 세밀한 동기화(CAS + synchronized)를 사용해 여러 스레드가 동시에 읽고 쓸 수 있습니다.\n면접 답변: HashMap은 thread-safe하지 않고, Hashtable은 모든 메서드에 락을 걸어 느립니다. ConcurrentHashMap은 버킷 단위로 락을 나누고 읽기에는 락을 걸지 않아 멀티스레드 환경에서 성능과 안전성을 모두 챙길 수 있습니다.'
  },
  {
    id: 'java-cme-output',
    topic: 'Java · 컬렉션',
    prompt: '다음 코드를 실행했을 때 발생하는 예외 클래스의 이름을 쓰시오.',
    code: String.raw`List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4));
for (Integer n : list) {
    if (n == 2) list.remove(n);
}
System.out.println(list);`,
    answers: ['ConcurrentModificationException', 'java.util.ConcurrentModificationException', 'CME'],
    explain: '향상된 for문은 내부적으로 Iterator를 쓰는데, 순회 중 list.remove()로 컬렉션을 직접 수정하면 modCount가 달라져 다음 next() 호출에서 ConcurrentModificationException이 발생합니다.\n면접 답변: 순회 도중 컬렉션 구조를 직접 바꾸면 fail-fast 동작으로 ConcurrentModificationException이 발생합니다. 삭제가 필요하면 Iterator.remove()나 removeIf()를 사용해야 합니다.'
  },
  {
    id: 'java-comparator',
    topic: 'Java · 컬렉션',
    prompt: 'Comparable과 Comparator 중, 클래스를 수정하지 않고 외부에서 정렬 기준을 따로 정의할 때 사용하는 인터페이스는?',
    code: '하나는 클래스 자신이 구현하여 compareTo()로 "기본(자연) 정렬 기준"을 정의한다.\n다른 하나는 compare(a, b)를 구현한 별도 객체(또는 람다)로 여러 가지 정렬 기준을 만들어 sort()에 전달한다.',
    answers: ['Comparator', '컴패레이터'],
    explain: 'Comparable은 클래스 내부에 compareTo로 기본 정렬을 정의하고, Comparator는 외부에서 compare로 다양한 정렬 기준을 정의합니다.\n면접 답변: Comparable은 객체 자신의 기본 정렬 기준을 compareTo로 정의하고, Comparator는 클래스를 수정하지 않고 외부에서 정렬 기준을 주입할 때 씁니다. 같은 객체를 이름순, 나이순 등 여러 방식으로 정렬해야 하면 Comparator를 씁니다.'
  },
  {
    id: 'java-comparator-output',
    topic: 'Java · 컬렉션',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`List<String> list = new ArrayList<>(List.of("bb", "a", "ccc", "dd"));
list.sort(Comparator.comparing(String::length)
                    .thenComparing(Comparator.reverseOrder()));
System.out.println(String.join(" ", list));`,
    answers: ['a dd bb ccc'],
    explain: '먼저 길이 오름차순으로 정렬합니다(a=1, bb/dd=2, ccc=3). 길이가 같은 bb와 dd는 thenComparing의 역순(내림차순) 기준으로 dd가 먼저 옵니다.\n면접 답변: Comparator.comparing으로 1차 기준을 만들고 thenComparing으로 2차 기준을 체이닝할 수 있습니다. reverseOrder()나 reversed()로 내림차순도 쉽게 지정할 수 있습니다.'
  },

  // ───────────────────────── Java · 예외 ─────────────────────────
  {
    id: 'java-checked-exception',
    topic: 'Java · 예외',
    prompt: '다음 설명에 해당하는 예외의 종류를 쓰시오.',
    code: 'RuntimeException을 상속하지 않는 Exception의 하위 예외로, 컴파일러가 처리를 강제한다. 반드시 try-catch로 잡거나 throws로 선언해야 컴파일된다. 예: IOException, SQLException',
    answers: ['Checked Exception', '체크 예외', '확인된 예외', 'Checked 예외', '체크드 익셉션', '검사 예외'],
    explain: 'RuntimeException을 상속하지 않은 예외는 Checked Exception으로, 컴파일 시점에 처리 여부를 검사합니다.\n면접 답변: Checked Exception은 컴파일러가 예외 처리를 강제하는 예외(IOException 등)이고, Unchecked Exception은 RuntimeException 하위로 처리가 강제되지 않습니다(NullPointerException 등). 스프링의 @Transactional은 기본적으로 Unchecked 예외에서만 롤백한다는 점도 중요합니다.'
  },
  {
    id: 'java-autocloseable',
    topic: 'Java · 예외',
    prompt: 'try-with-resources 구문에서 자원이 자동으로 닫히려면 해당 클래스가 어떤 인터페이스를 구현해야 하는가?',
    code: String.raw`try (BufferedReader br = new BufferedReader(new FileReader("a.txt"))) {
    System.out.println(br.readLine());
}   // 블록이 끝나면 br.close()가 자동 호출된다`,
    answers: ['AutoCloseable', 'java.lang.AutoCloseable', 'Closeable'],
    explain: 'try-with-resources는 AutoCloseable(Closeable은 그 하위 인터페이스)을 구현한 자원의 close()를 블록 종료 시 자동 호출합니다.\n면접 답변: try-with-resources는 AutoCloseable을 구현한 자원을 try 블록이 끝날 때 자동으로 close 해 줍니다. finally에서 직접 닫을 때보다 코드가 간결하고, close 중 발생한 예외도 suppressed 예외로 보존됩니다.'
  },
  {
    id: 'java-finally-output',
    topic: 'Java · 예외',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`static int f() {
    try {
        return 1;
    } finally {
        System.out.print("F ");
    }
}

public static void main(String[] args) {
    System.out.println(f());
}`,
    answers: ['F 1'],
    explain: 'try에서 return을 만나도 메서드가 반환되기 전에 finally 블록이 먼저 실행됩니다. 그래서 "F "가 먼저 출력되고, 반환된 1이 그 뒤에 출력됩니다.\n면접 답변: finally는 try에서 return이나 예외가 발생해도 반드시 실행되는 블록입니다. 다만 finally 안에서 return을 하면 try의 반환값이나 예외를 덮어써 버리므로 피해야 합니다.'
  },

  // ───────────────────────── Java · 동시성 ─────────────────────────
  {
    id: 'java-volatile',
    topic: 'Java · 동시성',
    prompt: '다음 설명에 해당하는 자바 키워드를 쓰시오.',
    code: '변수의 값을 CPU 캐시가 아닌 메인 메모리에서 직접 읽고 쓰도록 하여, 한 스레드가 변경한 값을 다른 스레드가 즉시 볼 수 있게(가시성 보장) 한다. 단, count++ 같은 복합 연산의 원자성은 보장하지 않는다.',
    answers: ['volatile', '볼라틸'],
    explain: 'volatile은 가시성(visibility)을 보장하지만 원자성은 보장하지 않습니다.\n면접 답변: volatile은 변수를 메인 메모리에서 직접 읽고 쓰게 해 스레드 간 가시성 문제를 해결합니다. 하지만 count++처럼 읽고-수정하고-쓰는 연산은 원자적이지 않으므로 synchronized나 AtomicInteger를 사용해야 합니다.\n꼬리 질문: volatile이 적합한 예시는? (한 스레드만 쓰고 여러 스레드가 읽는 종료 플래그)'
  },
  {
    id: 'java-race-condition',
    topic: 'Java · 동시성',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: String.raw`// 두 스레드가 동시에 1000번씩 increment()를 호출했는데 결과가 2000보다 작게 나온다.
private int count = 0;
public void increment() { count++; }

// 이처럼 여러 스레드가 공유 자원에 동시에 접근할 때, 실행 순서(타이밍)에 따라 결과가 달라지는 상황`,
    answers: ['경쟁 상태', 'Race Condition', '레이스 컨디션', '경쟁 조건', '경쟁상태'],
    explain: 'count++는 읽기, 증가, 쓰기의 세 단계라서 두 스레드가 끼어들면 갱신이 손실됩니다. 이런 상황이 경쟁 상태입니다.\n면접 답변: 경쟁 상태는 여러 스레드가 공유 자원에 동시에 접근해 실행 순서에 따라 결과가 달라지는 상황입니다. synchronized, Lock, AtomicInteger 같은 원자적 클래스로 임계 영역을 보호해 해결합니다.'
  },
  {
    id: 'java-thread-pool',
    topic: 'Java · 동시성',
    prompt: '다음 설명에 해당하는 개념을 쓰시오.',
    code: String.raw`ExecutorService executor = Executors.newFixedThreadPool(4);
executor.submit(() -> doWork());

// 작업마다 스레드를 새로 만들지 않고, 미리 일정 개수의 스레드를 만들어 두고 재사용하여
// 스레드 생성/소멸 비용을 줄이고 동시에 실행되는 스레드 수를 제한하는 기법`,
    answers: ['스레드 풀', 'Thread Pool', '쓰레드 풀', 'ThreadPool', '스레드풀'],
    explain: '스레드를 미리 만들어 재사용하는 것이 스레드 풀이며, 자바에서는 ExecutorService로 사용합니다.\n면접 답변: 스레드 풀은 스레드를 미리 만들어 두고 작업 큐의 작업을 할당해 재사용하는 방식입니다. 스레드 생성 비용을 줄이고 스레드 수를 제한해 자원 고갈을 막을 수 있으며, 톰캣 같은 WAS도 요청 처리에 스레드 풀을 사용합니다.'
  },

  // ───────────────────────── Java · Java 8+ ─────────────────────────
  {
    id: 'java-stream-lazy-output',
    topic: 'Java · Stream',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`Stream.of(1, 2, 3, 4)
    .filter(n -> { System.out.print("f" + n + " "); return n % 2 == 0; })
    .map(n -> { System.out.print("m" + n + " "); return n * 10; })
    .findFirst()
    .ifPresent(System.out::println);`,
    answers: ['f1 f2 m2 20'],
    explain: '스트림은 지연 연산이라 원소 하나씩 filter, map을 수직으로 통과시키고, findFirst는 첫 결과를 찾으면 바로 멈춥니다(쇼트 서킷). 1은 filter에서 걸러지고, 2가 filter와 map을 통과해 20이 되면 종료되어 3, 4는 처리되지 않습니다.\n면접 답변: 스트림의 중간 연산은 최종 연산이 호출될 때까지 실행되지 않는 지연 연산이고, 원소 단위로 파이프라인을 통과합니다. 그래서 findFirst, limit 같은 쇼트 서킷 연산과 함께 쓰면 불필요한 연산을 하지 않습니다.'
  },
  {
    id: 'java-optional-orelse-output',
    topic: 'Java · Optional',
    prompt: '다음 코드의 출력 결과를 쓰시오.',
    code: String.raw`static String make() {
    System.out.print("make ");
    return "B";
}

public static void main(String[] args) {
    String r1 = Optional.of("A").orElse(make());
    String r2 = Optional.of("A").orElseGet(() -> make());
    System.out.println(r1 + " " + r2);
}`,
    answers: ['make A A'],
    explain: 'orElse(make())는 인자를 먼저 평가하므로 값이 있어도 make()가 호출되어 "make "가 출력됩니다. orElseGet은 Supplier를 받아 값이 없을 때만 호출하므로 make()가 실행되지 않습니다.\n면접 답변: orElse는 값의 존재 여부와 상관없이 인자를 항상 평가하고, orElseGet은 값이 없을 때만 Supplier를 실행합니다. 대체값 생성이 DB 조회처럼 비싸다면 orElseGet을 써야 합니다.'
  },
  {
    id: 'java-functional-interface',
    topic: 'Java · 람다',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: String.raw`@FunctionalInterface
interface Calculator {
    int apply(int a, int b);
}

Calculator add = (a, b) -> a + b;

// 위처럼 추상 메서드가 딱 하나뿐이어서 람다식의 대상 타입이 될 수 있는 인터페이스
// (예: Runnable, Supplier, Function, Predicate)`,
    answers: ['함수형 인터페이스', 'Functional Interface', '함수형인터페이스', 'FunctionalInterface'],
    explain: '추상 메서드가 하나뿐인 인터페이스를 함수형 인터페이스라고 하며 람다식으로 구현할 수 있습니다.\n면접 답변: 함수형 인터페이스는 추상 메서드가 정확히 하나인 인터페이스로, 람다식이나 메서드 참조로 구현할 수 있습니다. @FunctionalInterface를 붙이면 컴파일러가 조건을 검사해 줍니다.'
  },
  {
    id: 'java-record',
    topic: 'Java · Java 16+',
    prompt: '다음 코드의 빈칸에 들어갈, Java 16에서 정식 도입된 키워드를 쓰시오.',
    code: String.raw`public ______ Member(String name, int age) {}

// 위 한 줄로 private final 필드, 생성자, 접근자 name()/age(),
// equals(), hashCode(), toString()이 자동 생성되는 불변 데이터 클래스가 만들어진다.`,
    answers: ['record', '레코드'],
    explain: 'record는 불변 데이터 운반 객체를 간결하게 선언하는 기능입니다.\n면접 답변: record는 Java 16에서 도입된 불변 데이터 클래스로, 필드, 생성자, 접근자, equals, hashCode, toString을 자동으로 만들어 줍니다. DTO처럼 값만 담는 객체에 적합하지만, 필드가 final이라 JPA 엔티티로는 쓸 수 없습니다.'
  },

  // ───────────────────────── Java · SOLID ─────────────────────────
  {
    id: 'java-solid-srp',
    topic: 'Java · SOLID',
    prompt: '다음 설명에 해당하는 SOLID 원칙을 쓰시오.',
    code: '하나의 클래스는 하나의 책임만 가져야 하며, 클래스를 변경해야 하는 이유는 오직 하나여야 한다. 예: 주문 처리 클래스가 이메일 발송과 엑셀 출력까지 담당하고 있다면 분리해야 한다.',
    answers: ['SRP', '단일 책임 원칙', 'Single Responsibility Principle', '단일책임원칙'],
    explain: '변경 이유가 하나여야 한다는 것이 단일 책임 원칙(SRP)입니다.\n면접 답변: SRP는 클래스가 하나의 책임만 가져야 한다는 원칙으로, 변경 이유가 하나뿐이도록 설계하는 것입니다. 책임이 섞이면 한 기능 수정이 다른 기능에 영향을 주기 쉬워집니다.'
  },
  {
    id: 'java-solid-ocp',
    topic: 'Java · SOLID',
    prompt: '다음 설명에 해당하는 SOLID 원칙을 쓰시오.',
    code: '소프트웨어 요소는 확장에는 열려 있고, 변경에는 닫혀 있어야 한다. 예: 새로운 할인 정책을 추가할 때 기존 OrderService 코드를 고치지 않고, DiscountPolicy 인터페이스의 새 구현체만 추가하면 되도록 설계한다.',
    answers: ['OCP', '개방 폐쇄 원칙', '개방-폐쇄 원칙', 'Open-Closed Principle', 'Open Closed Principle', '개방폐쇄원칙'],
    explain: '확장에는 열리고 수정에는 닫혀야 한다는 원칙이 개방-폐쇄 원칙(OCP)입니다.\n면접 답변: OCP는 기존 코드를 수정하지 않고 기능을 확장할 수 있어야 한다는 원칙입니다. 인터페이스와 다형성을 활용하고, 스프링의 DI가 구현체를 바꿔 끼우는 것을 도와 OCP를 지키기 쉽게 합니다.'
  },
  {
    id: 'java-solid-lsp',
    topic: 'Java · SOLID',
    prompt: '다음 설명에 해당하는 SOLID 원칙을 쓰시오.',
    code: '하위 타입은 언제나 상위 타입으로 교체할 수 있어야 한다. 즉, 부모 타입을 사용하는 코드에 자식 객체를 넣어도 프로그램의 정확성이 깨지면 안 된다. 예: 정사각형이 직사각형을 상속해 setWidth의 동작이 달라지는 문제.',
    answers: ['LSP', '리스코프 치환 원칙', 'Liskov Substitution Principle', '리스코프치환원칙', '리스코프 치환'],
    explain: '자식이 부모의 규약을 지켜 언제든 대체 가능해야 한다는 것이 리스코프 치환 원칙(LSP)입니다.\n면접 답변: LSP는 자식 클래스가 부모 클래스의 계약을 지켜서 부모 자리에 자식을 넣어도 정상 동작해야 한다는 원칙입니다. 단순히 컴파일이 되는 것이 아니라 기대 동작까지 같아야 한다는 의미입니다.'
  },
  {
    id: 'java-solid-dip',
    topic: 'Java · SOLID',
    prompt: '다음 설명에 해당하는 SOLID 원칙을 쓰시오.',
    code: '상위 모듈은 하위 모듈의 구체 클래스에 의존하지 말고, 둘 다 추상화(인터페이스)에 의존해야 한다. 예: OrderService가 MySqlOrderRepository가 아닌 OrderRepository 인터페이스에 의존하도록 한다.',
    answers: ['DIP', '의존 역전 원칙', '의존관계 역전 원칙', 'Dependency Inversion Principle', '의존성 역전 원칙', '의존역전원칙'],
    explain: '구체가 아닌 추상에 의존하라는 것이 의존 역전 원칙(DIP)입니다.\n면접 답변: DIP는 구체 클래스가 아닌 인터페이스 같은 추상화에 의존해야 한다는 원칙입니다. 그래야 구현체를 바꿔도 상위 코드가 영향을 받지 않고, 스프링은 DI 컨테이너로 이 원칙을 자연스럽게 지원합니다.'
  },

  // ═════════════════════════ Spring ═════════════════════════
  {
    id: 'spring-ioc',
    topic: 'Spring · 핵심 개념',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: '객체의 생성, 의존관계 연결, 생명주기 관리를 개발자가 직접 하지 않고 프레임워크(컨테이너)가 대신 담당하는 것. 프로그램의 제어 흐름 주도권이 개발자 코드에서 프레임워크로 넘어간다.',
    answers: ['IoC', '제어의 역전', 'Inversion of Control', '제어 역전', '제어의역전'],
    explain: '제어 흐름의 주도권이 프레임워크로 넘어가는 것이 제어의 역전(IoC)이며, DI는 IoC를 구현하는 대표적인 방법입니다.\n면접 답변: IoC는 객체 생성과 의존관계 관리를 개발자가 아닌 컨테이너가 담당하는 것입니다. 개발자는 비즈니스 로직에 집중하고, 스프링 컨테이너가 빈을 만들고 연결해 줍니다.\n꼬리 질문: 라이브러리와 프레임워크의 차이는? (제어권이 누구에게 있는가)'
  },
  {
    id: 'spring-di',
    topic: 'Spring · 핵심 개념',
    prompt: '다음 설명에 해당하는 용어를 쓰시오.',
    code: String.raw`@Service
public class OrderService {
    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;   // 외부(컨테이너)에서 넣어줌
    }
}
// 객체가 필요로 하는 다른 객체를 직접 new로 생성하지 않고, 외부에서 넣어 주는 것`,
    answers: ['DI', '의존성 주입', 'Dependency Injection', '의존관계 주입', '의존성주입'],
    explain: '필요한 의존 객체를 외부에서 주입받는 것이 의존성 주입(DI)입니다.\n면접 답변: DI는 객체가 의존하는 다른 객체를 직접 생성하지 않고 외부에서 주입받는 것입니다. 결합도가 낮아져 구현체 교체가 쉽고, 테스트 시 Mock 객체를 넣기도 쉬워집니다.'
  },
  {
    id: 'spring-scope-singleton',
    topic: 'Spring · 빈 스코프',
    prompt: '스프링 빈의 기본(default) 스코프를 쓰시오.',
    code: '별도 설정이 없으면 스프링 컨테이너는 하나의 빈 정의에 대해 객체를 딱 하나만 만들고, 모든 요청에서 같은 인스턴스를 공유한다.',
    answers: ['singleton', '싱글톤', 'Singleton Scope', '싱글턴'],
    explain: '스프링 빈의 기본 스코프는 singleton입니다.\n면접 답변: 스프링 빈은 기본적으로 싱글톤이라 컨테이너에 하나만 생성되어 공유됩니다. 그래서 빈은 무상태(stateless)로 설계해야 하며, 공유 가능한 가변 필드를 두면 여러 요청 스레드가 동시에 접근해 동시성 문제가 생깁니다.\n꼬리 질문: 싱글톤 빈에 사용자별 데이터를 필드로 저장하면 어떻게 되나?'
  },
  {
    id: 'spring-scope-prototype',
    topic: 'Spring · 빈 스코프',
    prompt: '다음 설명에 해당하는 스프링 빈 스코프를 쓰시오.',
    code: '컨테이너에서 빈을 조회(getBean, 주입)할 때마다 새로운 인스턴스를 생성해 반환한다. 컨테이너는 생성과 의존관계 주입, 초기화까지만 관여하고 이후 관리하지 않으므로 @PreDestroy가 호출되지 않는다.',
    answers: ['prototype', '프로토타입', 'Prototype Scope'],
    explain: '조회할 때마다 새 객체를 만드는 스코프는 prototype입니다.\n면접 답변: prototype 스코프는 요청할 때마다 새 빈을 생성하며, 컨테이너가 생성과 초기화까지만 담당하고 소멸은 관리하지 않습니다. 싱글톤 빈에 prototype 빈을 주입하면 주입 시점에 한 번만 생성되므로, 매번 새로 받으려면 ObjectProvider 등을 사용해야 합니다.'
  },
  {
    id: 'spring-constructor-injection',
    topic: 'Spring · DI',
    prompt: '스프링에서 공식적으로 권장되는 의존성 주입 방식을 쓰시오.',
    code: '- 필드를 final로 선언할 수 있어 불변성이 보장된다.\n- 의존성 누락 시 컴파일 시점에 오류를 알 수 있다.\n- 순환 참조를 애플리케이션 시작 시점에 발견할 수 있다.\n- 스프링 없이 순수 자바 단위 테스트에서 new로 쉽게 의존성을 넣을 수 있다.',
    answers: ['생성자 주입', 'Constructor Injection', '생성자주입', '생성자 주입 방식'],
    explain: '위 장점은 모두 생성자 주입의 특징입니다. 필드 주입, 세터 주입보다 생성자 주입이 권장됩니다.\n면접 답변: 생성자 주입을 권장하는 이유는 final로 불변성을 보장하고, 누락된 의존성을 컴파일 시점에 잡을 수 있으며, 테스트 시 직접 객체를 넣기 쉽기 때문입니다. 생성자가 하나면 @Autowired도 생략할 수 있고, Lombok의 @RequiredArgsConstructor와 함께 많이 씁니다.'
  },
  {
    id: 'spring-primary',
    topic: 'Spring · DI',
    prompt: '같은 타입의 빈이 여러 개일 때, 별도 지정이 없으면 우선적으로 주입되도록 기본 빈을 지정하는 애너테이션을 쓰시오.',
    code: String.raw`public interface DiscountPolicy {}

@Component ______
public class RateDiscountPolicy implements DiscountPolicy {}

@Component
public class FixDiscountPolicy implements DiscountPolicy {}

// 이 애너테이션이 없으면 DiscountPolicy 주입 시 NoUniqueBeanDefinitionException 발생`,
    answers: ['@Primary', 'Primary'],
    explain: '@Primary가 붙은 빈이 같은 타입 후보 중 우선 주입됩니다. 특정 빈을 이름으로 골라 주입할 때는 @Qualifier를 씁니다.\n면접 답변: 같은 타입 빈이 여러 개면 NoUniqueBeanDefinitionException이 발생하는데, @Primary로 기본 빈을 지정하거나 @Qualifier로 주입 지점에서 명시해 해결합니다. 둘이 같이 있으면 더 구체적인 @Qualifier가 우선합니다.'
  },
  {
    id: 'spring-repository-annotation',
    topic: 'Spring · 스테레오타입',
    prompt: '다음 설명에 해당하는 스프링 스테레오타입 애너테이션을 쓰시오.',
    code: '@Component를 포함해 컴포넌트 스캔 대상이 되며, 데이터 접근 계층(DAO)임을 나타낸다. 추가로 데이터 접근 기술에서 발생한 예외(예: JDBC, JPA 예외)를 스프링의 DataAccessException 계층으로 변환해 준다.',
    answers: ['@Repository', 'Repository'],
    explain: '@Repository는 데이터 접근 계층을 표시하고 예외 변환 기능을 제공합니다.\n면접 답변: @Controller, @Service, @Repository는 모두 @Component를 포함해 빈으로 등록되지만 계층의 역할을 드러냅니다. 특히 @Repository는 DB 기술별 예외를 스프링의 DataAccessException으로 변환해 서비스 계층이 특정 기술에 종속되지 않게 해 줍니다.'
  },
  {
    id: 'spring-postconstruct',
    topic: 'Spring · 빈 생명주기',
    prompt: '스프링 빈의 의존관계 주입이 끝난 직후 초기화 로직을 실행하도록 메서드에 붙이는 애너테이션을 쓰시오.',
    code: String.raw`@Component
public class CacheLoader {
    @Autowired private ProductRepository repo;

    ______
    public void init() {
        // repo가 주입된 이후에 호출됨 -> 캐시 미리 로딩
    }

    @PreDestroy
    public void close() { /* 컨테이너 종료 전 정리 */ }
}`,
    answers: ['@PostConstruct', 'PostConstruct'],
    explain: '@PostConstruct는 생성과 의존관계 주입이 끝난 뒤 호출되는 초기화 콜백입니다. 생성자 시점에는 필드 주입이 아직 안 되어 있으므로 이 시점에 초기화합니다.\n면접 답변: 빈 생명주기는 컨테이너 생성, 빈 생성, 의존관계 주입, 초기화 콜백, 사용, 소멸 전 콜백, 종료 순입니다. 초기화 콜백은 @PostConstruct, 소멸 콜백은 @PreDestroy를 쓰는 것이 가장 간단한 방법입니다.'
  },

  // ───────────────────────── Spring · 트랜잭션 ─────────────────────────
  {
    id: 'spring-tx-required',
    topic: 'Spring · 트랜잭션',
    prompt: '@Transactional의 기본 전파(propagation) 속성 값을 쓰시오.',
    code: '이미 진행 중인 트랜잭션이 있으면 그 트랜잭션에 참여하고, 없으면 새 트랜잭션을 시작한다.',
    answers: ['REQUIRED', 'Propagation.REQUIRED', '리콰이어드'],
    explain: '기본 전파 속성은 REQUIRED로, 기존 트랜잭션에 참여하거나 없으면 새로 만듭니다.\n면접 답변: 기본 전파 속성은 REQUIRED라서 서비스 A가 서비스 B를 호출하면 두 메서드가 하나의 트랜잭션으로 묶입니다. 그래서 내부에서 예외가 나 롤백 마크가 찍히면 외부 트랜잭션도 함께 롤백됩니다.'
  },
  {
    id: 'spring-tx-requires-new',
    topic: 'Spring · 트랜잭션',
    prompt: '다음 요구사항을 만족시키기 위해 로그 저장 메서드에 지정해야 할 @Transactional 전파 속성을 쓰시오.',
    code: '주문 처리 트랜잭션이 실패해 롤백되더라도, 그 과정에서 남긴 실패 로그는 DB에 반드시 커밋되어 남아야 한다. 즉, 기존 트랜잭션이 있더라도 항상 별도의 새 트랜잭션을 시작해야 한다.',
    answers: ['REQUIRES_NEW', 'Propagation.REQUIRES_NEW', 'REQUIRES NEW', 'REQUIRESNEW'],
    explain: 'REQUIRES_NEW는 기존 트랜잭션을 잠시 보류하고 항상 새 트랜잭션을 시작하므로, 외부 트랜잭션 롤백과 무관하게 독립적으로 커밋됩니다.\n면접 답변: REQUIRES_NEW는 기존 트랜잭션과 분리된 새 트랜잭션을 만들어 독립적으로 커밋, 롤백합니다. 로그 저장처럼 본 작업 실패와 무관하게 남아야 하는 작업에 쓰지만, DB 커넥션을 동시에 두 개 사용한다는 점을 주의해야 합니다.'
  },
  {
    id: 'spring-tx-self-invocation',
    topic: 'Spring · 트랜잭션',
    prompt: '다음 코드에서 order()를 호출했을 때 save()의 @Transactional이 적용되지 않는다. 이 문제를 무엇이라고 부르는가?',
    code: String.raw`@Service
public class OrderService {

    public void order() {
        save();          // 같은 클래스 내부 메서드를 this로 직접 호출
    }

    @Transactional
    public void save() { ... }
}`,
    answers: ['자기 호출', 'Self-Invocation', 'Self Invocation', '내부 호출', '셀프 인보케이션', '자기호출', '내부 메서드 호출'],
    explain: '@Transactional은 프록시 객체가 메서드 호출을 가로채 트랜잭션을 적용합니다. 내부에서 this.save()로 호출하면 프록시를 거치지 않고 실제 객체를 직접 호출하므로 트랜잭션이 적용되지 않습니다.\n면접 답변: 스프링 AOP는 프록시 기반이라 외부에서 프록시를 통해 호출될 때만 부가기능이 적용됩니다. 같은 클래스 안에서 호출하면 프록시를 거치지 않아 @Transactional이 무시되며, 메서드를 별도 클래스(빈)로 분리하는 것이 가장 일반적인 해결책입니다.\n꼬리 질문: private 메서드에 @Transactional을 붙이면? (프록시가 오버라이드할 수 없어 적용 안 됨)'
  },
  {
    id: 'spring-tx-rollback',
    topic: 'Spring · 트랜잭션',
    prompt: '@Transactional은 기본 설정에서 어떤 예외가 발생해야 롤백하는가? (예외 클래스 이름으로 쓰시오)',
    code: String.raw`@Transactional
public void pay() throws Exception {
    repository.save(order);
    throw new Exception("checked");   // 이 경우 기본 설정으로는 롤백되지 않고 커밋된다
}

// 기본적으로 롤백되는 예외: ______ (와 Error)
// 체크 예외도 롤백하려면 rollbackFor = Exception.class 지정`,
    answers: ['RuntimeException', '런타임 예외', 'Unchecked Exception', '언체크 예외', 'RuntimeException과 Error', '언체크드 예외'],
    explain: '스프링 트랜잭션은 기본적으로 RuntimeException(언체크 예외)과 Error에서만 롤백하고, 체크 예외는 커밋합니다.\n면접 답변: @Transactional은 기본적으로 RuntimeException과 Error가 발생하면 롤백하고, 체크 예외는 비즈니스 상황으로 보고 커밋합니다. 체크 예외에도 롤백하려면 rollbackFor 속성을 지정해야 합니다.'
  },
  {
    id: 'spring-tx-readonly',
    topic: 'Spring · 트랜잭션',
    prompt: '조회만 하는 서비스 메서드에서, JPA의 플러시와 변경 감지(스냅샷 비교)를 생략해 성능을 높이기 위해 @Transactional에 지정하는 속성 이름을 쓰시오.',
    code: String.raw`@Transactional(______ = true)
public List<MemberDto> findAll() {
    return memberRepository.findAll().stream().map(MemberDto::from).toList();
}`,
    answers: ['readOnly', 'readOnly = true', 'readOnly=true', '읽기 전용', 'read only', 'readonly true'],
    explain: 'readOnly = true로 설정하면 Hibernate가 플러시를 하지 않고 스냅샷을 보관하지 않아 메모리와 성능이 개선됩니다. DB에 따라 읽기 전용 커넥션(레플리카)으로 라우팅할 수도 있습니다.\n면접 답변: 조회 전용 메서드에는 @Transactional(readOnly = true)를 붙여 플러시와 변경 감지를 생략하고 성능을 최적화합니다. 또한 코드상으로 이 메서드가 데이터를 변경하지 않는다는 의도를 드러낼 수 있습니다.'
  },
  {
    id: 'spring-isolation-dirty-read',
    topic: 'Spring · 트랜잭션',
    prompt: '다음 설명에 해당하는 트랜잭션 이상 현상을 쓰시오.',
    code: '트랜잭션 A가 데이터를 수정하고 아직 커밋하지 않았는데, 트랜잭션 B가 그 수정된 값을 읽어 버린다. 이후 A가 롤백하면 B는 존재한 적 없는 데이터를 읽은 셈이 된다. 격리 수준 READ_UNCOMMITTED에서 발생한다.',
    answers: ['Dirty Read', '더티 리드', '오손 읽기', 'Dirty Reads', '더티리드'],
    explain: '커밋되지 않은 데이터를 읽는 현상이 Dirty Read이며, READ_COMMITTED 이상에서 방지됩니다.\n면접 답변: 격리 수준은 READ_UNCOMMITTED, READ_COMMITTED, REPEATABLE_READ, SERIALIZABLE 순으로 높아집니다. Dirty Read는 READ_COMMITTED부터, Non-Repeatable Read는 REPEATABLE_READ부터, Phantom Read는 SERIALIZABLE에서 방지됩니다. MySQL InnoDB의 기본값은 REPEATABLE_READ입니다.'
  },

  // ───────────────────────── Spring · AOP ─────────────────────────
  {
    id: 'spring-aop',
    topic: 'Spring · AOP',
    prompt: '다음 설명에 해당하는 프로그래밍 패러다임을 쓰시오.',
    code: '로깅, 트랜잭션, 보안, 실행 시간 측정처럼 여러 클래스에 공통으로 흩어져 있는 횡단 관심사(cross-cutting concern)를 핵심 비즈니스 로직에서 분리하여 모듈화하는 방식. 스프링은 프록시를 이용해 이를 지원한다.',
    answers: ['AOP', '관점 지향 프로그래밍', 'Aspect Oriented Programming', 'Aspect-Oriented Programming', '관점지향프로그래밍', '관점 지향'],
    explain: '횡단 관심사를 분리하는 것이 AOP(관점 지향 프로그래밍)입니다. @Transactional도 AOP로 동작합니다.\n면접 답변: AOP는 여러 곳에 반복되는 부가 기능을 핵심 로직과 분리해 하나의 모듈(Aspect)로 관리하는 방식입니다. 스프링은 런타임에 프록시 객체를 만들어 메서드 호출 전후에 부가 기능을 끼워 넣는 방식으로 AOP를 구현합니다.'
  },
  {
    id: 'spring-aop-pointcut',
    topic: 'Spring · AOP',
    prompt: 'AOP 용어 중, 아래 표현식처럼 부가 기능(Advice)을 적용할 대상(조인 포인트)을 선별하는 것을 무엇이라 하는가?',
    code: String.raw`@Around("execution(* com.shop.service..*(..))")
public Object logTime(ProceedingJoinPoint pjp) throws Throwable {
    long start = System.currentTimeMillis();
    try { return pjp.proceed(); }
    finally { log.info("time = {}", System.currentTimeMillis() - start); }
}`,
    answers: ['Pointcut', '포인트컷', '포인트 컷'],
    explain: 'execution(...) 표현식은 어느 메서드에 Advice를 적용할지 선별하는 포인트컷입니다.\n면접 답변: AOP의 주요 용어로 Advice는 실제 부가 기능 코드, Pointcut은 적용 대상을 고르는 조건, JoinPoint는 적용 가능한 지점(스프링에서는 메서드 실행), Aspect는 Advice와 Pointcut을 묶은 모듈입니다.'
  },
  {
    id: 'spring-proxy',
    topic: 'Spring · AOP',
    prompt: '스프링 AOP와 @Transactional은 실제 빈 대신 무엇을 컨테이너에 등록해 메서드 호출을 가로채는 방식으로 동작하는가?',
    code: '클라이언트 -> (A) -> 실제 서비스 객체\n(A)는 실제 객체와 같은 타입으로 위장해 호출을 대신 받고, 트랜잭션 시작/커밋 같은 부가 기능을 수행한 뒤 실제 객체의 메서드를 호출한다. 스프링 부트는 기본적으로 CGLIB로 (A)를 만든다.',
    answers: ['프록시', 'Proxy', '프록시 객체', 'Proxy Object', 'AOP 프록시', 'CGLIB 프록시'],
    explain: '스프링은 대상 빈을 감싼 프록시 객체를 대신 등록하고, 프록시가 부가 기능을 수행한 뒤 실제 객체를 호출합니다.\n면접 답변: 스프링 AOP는 프록시 기반으로, 인터페이스가 있으면 JDK 동적 프록시, 없으면 CGLIB으로 클래스를 상속한 프록시를 만듭니다(스프링 부트는 기본 CGLIB). 프록시를 거치지 않는 내부 호출에는 AOP가 적용되지 않는다는 한계가 있습니다.'
  },

  // ───────────────────────── Spring · MVC / Web ─────────────────────────
  {
    id: 'spring-mvc-pattern',
    topic: 'Spring · MVC',
    prompt: '다음 설명에 해당하는 디자인 패턴의 이름을 영문 약어로 쓰시오.',
    code: '애플리케이션을 세 역할로 나눈다.\n- 데이터와 비즈니스 로직을 담당하는 부분\n- 사용자에게 보여지는 화면을 담당하는 부분\n- 사용자 요청을 받아 앞의 두 부분을 연결하고 흐름을 제어하는 부분',
    answers: ['MVC', 'Model View Controller', 'Model-View-Controller', '모델 뷰 컨트롤러', 'MVC 패턴'],
    explain: 'Model, View, Controller로 역할을 나누는 패턴이 MVC입니다.\n면접 답변: MVC는 Model(데이터), View(화면), Controller(요청 처리와 흐름 제어)로 역할을 분리해 각자의 변경이 서로에게 미치는 영향을 줄이는 패턴입니다. Spring MVC는 DispatcherServlet을 중심으로 이 구조를 구현합니다.'
  },
  {
    id: 'spring-dispatcherservlet',
    topic: 'Spring · MVC',
    prompt: '다음 설명에 해당하는 Spring MVC의 핵심 서블릿 이름을 쓰시오.',
    code: '모든 HTTP 요청을 가장 먼저 받는 프론트 컨트롤러. HandlerMapping으로 요청을 처리할 컨트롤러를 찾고, HandlerAdapter로 실행한 뒤, ViewResolver나 HttpMessageConverter를 이용해 응답을 만든다.',
    answers: ['DispatcherServlet', '디스패처 서블릿', '디스패처서블릿'],
    explain: 'Spring MVC의 프론트 컨트롤러는 DispatcherServlet입니다.\n면접 답변: DispatcherServlet은 모든 요청을 받는 프론트 컨트롤러로, HandlerMapping으로 컨트롤러를 찾고 HandlerAdapter로 실행한 뒤 결과를 View 또는 메시지 컨버터로 응답합니다. 공통 처리를 한 곳에 모을 수 있다는 것이 프론트 컨트롤러 패턴의 장점입니다.'
  },
  {
    id: 'spring-filter',
    topic: 'Spring · Web',
    prompt: '필터(Filter)와 인터셉터(Interceptor) 중, 스프링이 아닌 서블릿 컨테이너(톰캣)가 관리하며 DispatcherServlet에 요청이 도달하기 전에 실행되는 것은?',
    code: '요청 흐름: HTTP 요청 -> WAS -> (A) -> DispatcherServlet -> (B) -> Controller\n(A)는 서블릿 스펙에 정의되어 있고, (B)는 스프링 MVC가 제공한다. 인코딩 설정이나 XSS 방어처럼 스프링과 무관한 전역 처리는 보통 (A)에서 한다.',
    answers: ['필터', 'Filter', 'Servlet Filter', '서블릿 필터'],
    explain: '필터는 서블릿 스펙으로 WAS가 관리하며 DispatcherServlet 앞에서 동작합니다. 인터셉터는 스프링 MVC가 관리하며 DispatcherServlet과 컨트롤러 사이에서 동작합니다.\n면접 답변: 필터는 서블릿 컨테이너 레벨에서 DispatcherServlet 이전에 동작하고, 인터셉터는 스프링 컨텍스트 안에서 컨트롤러 호출 전후에 동작합니다. 인코딩, 보안 같은 전역 처리는 필터, 로그인 체크처럼 핸들러 정보가 필요한 처리는 인터셉터가 적합합니다. Spring Security도 필터 기반입니다.'
  },
  {
    id: 'spring-responsebody',
    topic: 'Spring · MVC',
    prompt: '@RestController는 @Controller와 어떤 애너테이션을 합친 것인가?',
    code: '@Controller만 쓰면 메서드의 반환값(String)은 기본적으로 뷰 이름으로 해석되어 템플릿을 찾는다.\n@RestController를 쓰면 반환 객체가 HttpMessageConverter를 통해 JSON 등으로 변환되어 HTTP 응답 본문에 바로 쓰인다.',
    answers: ['@ResponseBody', 'ResponseBody'],
    explain: '@RestController = @Controller + @ResponseBody입니다.\n면접 답변: @Controller는 주로 뷰를 반환하는 컨트롤러이고, @RestController는 @ResponseBody가 포함되어 반환값을 HTTP 응답 바디에 직접 씁니다. 객체를 반환하면 Jackson 기반 메시지 컨버터가 JSON으로 변환해 REST API를 만들 때 사용합니다.'
  },
  {
    id: 'spring-boot-autoconfig',
    topic: 'Spring · Boot',
    prompt: '다음 설명에 해당하는 스프링 부트의 기능을 쓰시오.',
    code: 'spring-boot-starter-data-jpa 의존성만 추가했을 뿐인데, DataSource, EntityManagerFactory, TransactionManager 빈이 별도 설정 없이 자동으로 등록되었다. 클래스패스에 있는 라이브러리와 설정값을 보고 @Conditional 조건에 따라 필요한 빈을 자동 등록하는 기능이다.',
    answers: ['자동 구성', 'Auto Configuration', 'AutoConfiguration', '자동 설정', '오토 컨피규레이션', '@EnableAutoConfiguration', 'EnableAutoConfiguration', 'Auto-Configuration'],
    explain: '클래스패스를 기반으로 필요한 빈을 자동으로 등록하는 기능이 스프링 부트의 자동 구성(Auto Configuration)입니다.\n면접 답변: 스프링 부트는 @SpringBootApplication에 포함된 @EnableAutoConfiguration으로, 클래스패스의 라이브러리를 감지해 @Conditional 조건에 맞는 설정 빈을 자동 등록합니다. 개발자가 같은 빈을 직접 등록하면 자동 구성은 물러납니다(@ConditionalOnMissingBean).\n꼬리 질문: 스프링 부트가 스프링에 비해 편한 점은? (자동 구성, 스타터 의존성, 내장 톰캣)'
  },
  {
    id: 'spring-security-authorization',
    topic: 'Spring · Security',
    prompt: '보안에서 "인증(Authentication)"과 짝을 이루는 개념으로, 인증된 사용자가 특정 자원에 접근할 권한이 있는지 확인하는 과정을 무엇이라 하는가?',
    code: '- (인증) 너 누구야? -> 아이디/비밀번호로 사용자를 확인\n- (이것) 너 이거 해도 돼? -> ROLE_ADMIN만 /admin/** 에 접근 가능\n권한이 없으면 HTTP 403 Forbidden, 인증 자체가 안 되어 있으면 401 Unauthorized를 응답한다.',
    answers: ['인가', 'Authorization', '권한 부여', '권한부여', '오소리제이션'],
    explain: '권한을 확인하는 과정은 인가(Authorization)입니다. 인증이 먼저, 인가가 나중입니다.\n면접 답변: 인증은 사용자가 누구인지 확인하는 것이고, 인가는 인증된 사용자가 해당 자원에 접근할 권한이 있는지 확인하는 것입니다. 인증 실패는 401, 인가 실패는 403으로 응답하는 것이 일반적입니다.'
  },
  {
    id: 'spring-security-context-holder',
    topic: 'Spring · Security',
    prompt: 'Spring Security에서 현재 요청을 보낸 사용자의 인증 정보(Authentication)를 꺼낼 때 사용하는 클래스 이름을 쓰시오.',
    code: String.raw`Authentication auth = ______.getContext().getAuthentication();
String username = auth.getName();

// 기본적으로 ThreadLocal에 SecurityContext를 저장하여, 같은 요청 스레드 어디서든 꺼낼 수 있다.`,
    answers: ['SecurityContextHolder', '시큐리티 컨텍스트 홀더'],
    explain: 'SecurityContextHolder는 ThreadLocal에 SecurityContext를 보관해 현재 스레드의 인증 정보를 제공합니다.\n면접 답변: Spring Security는 필터 체인에서 인증에 성공하면 Authentication 객체를 SecurityContext에 담아 SecurityContextHolder에 저장합니다. 기본 전략이 ThreadLocal이라 같은 요청 스레드 안에서는 어디서든 현재 사용자 정보를 꺼낼 수 있습니다.'
  },

  // ───────────────────────── Spring · JPA ─────────────────────────
  {
    id: 'spring-orm',
    topic: 'JPA · ORM',
    prompt: '다음 설명에 해당하는 기술을 영문 약어로 쓰시오.',
    code: '객체 지향 언어의 객체(클래스)와 관계형 데이터베이스의 테이블을 자동으로 매핑해 주는 기술. 개발자가 SQL을 직접 작성하지 않고 객체를 다루듯 데이터를 저장, 조회할 수 있게 하며, 객체와 테이블 간의 패러다임 불일치를 해결한다. JPA는 자바의 이 기술 표준이다.',
    answers: ['ORM', 'Object Relational Mapping', 'Object-Relational Mapping', '객체 관계 매핑', '객체-관계 매핑'],
    explain: '객체와 테이블을 매핑하는 기술이 ORM입니다. JPA는 자바 ORM 표준 명세이고, Hibernate는 대표 구현체입니다.\n면접 답변: ORM은 객체와 관계형 DB 테이블을 매핑해 SQL을 직접 쓰지 않고 객체로 데이터를 다루게 해 주는 기술입니다. 생산성과 유지보수성이 좋지만, 복잡한 쿼리나 N+1 같은 성능 문제를 이해하지 못하면 오히려 문제가 될 수 있습니다.'
  },
  {
    id: 'spring-jpa-persistence-context',
    topic: 'JPA · 영속성 컨텍스트',
    prompt: '다음 설명에 해당하는 JPA의 개념을 쓰시오.',
    code: '엔티티를 영구 저장하는 논리적인 환경으로, EntityManager를 통해 접근한다. 트랜잭션 범위 안에서 엔티티를 관리하며 1차 캐시, 동일성 보장, 쓰기 지연, 변경 감지, 지연 로딩 같은 기능을 제공한다.',
    answers: ['영속성 컨텍스트', 'Persistence Context', '영속성컨텍스트', '퍼시스턴스 컨텍스트'],
    explain: '엔티티를 관리하는 1차 캐시 역할의 환경을 영속성 컨텍스트라고 합니다.\n면접 답변: 영속성 컨텍스트는 엔티티를 관리하는 일종의 1차 캐시 공간으로, 스프링에서는 기본적으로 트랜잭션과 생명주기가 같습니다. 이 덕분에 같은 트랜잭션 내 동일성 보장, 쓰기 지연, 변경 감지 같은 기능을 쓸 수 있습니다.'
  },
  {
    id: 'spring-jpa-dirty-checking',
    topic: 'JPA · 영속성 컨텍스트',
    prompt: '다음 코드에서 save()를 호출하지 않았는데도 UPDATE SQL이 실행된다. 이 JPA 기능을 무엇이라 하는가?',
    code: String.raw`@Transactional
public void changeName(Long id, String newName) {
    Member member = memberRepository.findById(id).orElseThrow();
    member.changeName(newName);
    // save() 호출 없음 -> 트랜잭션 커밋 시 UPDATE member SET name = ? ... 실행
}`,
    answers: ['변경 감지', 'Dirty Checking', '더티 체킹', '변경감지', '더티체킹'],
    explain: '영속 상태 엔티티는 처음 조회 시점의 스냅샷을 보관하고, 플러시 시점에 현재 값과 비교해 바뀐 부분을 UPDATE합니다. 이것이 변경 감지입니다.\n면접 답변: 변경 감지는 영속성 컨텍스트가 엔티티의 최초 상태 스냅샷과 플러시 시점의 상태를 비교해 변경된 엔티티의 UPDATE 쿼리를 자동으로 만드는 기능입니다. 영속 상태의 엔티티에만 적용되므로 준영속 엔티티는 변경해도 반영되지 않습니다.'
  },
  {
    id: 'spring-jpa-first-level-cache',
    topic: 'JPA · 영속성 컨텍스트',
    prompt: '다음 코드에서 SELECT 쿼리가 한 번만 실행되고 m1 == m2가 true인 이유가 되는, 영속성 컨텍스트 내부의 저장소를 무엇이라 하는가?',
    code: String.raw`@Transactional
public void test() {
    Member m1 = em.find(Member.class, 1L);   // DB 조회 (SELECT 실행)
    Member m2 = em.find(Member.class, 1L);   // SELECT 실행 안 됨
    System.out.println(m1 == m2);            // true
}`,
    answers: ['1차 캐시', 'First Level Cache', '1차캐시', '일차 캐시', 'First-Level Cache', 'L1 캐시'],
    explain: '영속성 컨텍스트는 @Id를 키로 엔티티를 1차 캐시에 저장합니다. 같은 ID로 다시 조회하면 DB가 아니라 1차 캐시에서 같은 인스턴스를 반환해 동일성이 보장됩니다.\n면접 답변: 1차 캐시는 영속성 컨텍스트 내부에 엔티티를 ID 기준으로 저장하는 공간으로, 같은 트랜잭션에서 같은 엔티티를 다시 조회하면 DB를 거치지 않고 반환합니다. 트랜잭션 단위라 애플리케이션 전체에서 공유되는 2차 캐시와는 다릅니다.'
  },
  {
    id: 'spring-jpa-n-plus-one',
    topic: 'JPA · 성능',
    prompt: '다음 상황에서 발생하는 대표적인 JPA 성능 문제의 이름을 쓰시오.',
    code: String.raw`List<Team> teams = teamRepository.findAll();      // SELECT * FROM team  (1번, 결과 10개)
for (Team team : teams) {
    System.out.println(team.getMembers().size()); // 팀마다 SELECT * FROM member WHERE team_id = ? (10번)
}
// 총 1 + 10 = 11번의 쿼리 실행`,
    answers: ['N+1', 'N+1 문제', 'N+1 Problem', 'N 플러스 1', 'N+1 쿼리 문제', '1+N', '1+N 문제'],
    explain: '1번의 조회 결과 N개 각각에 대해 연관 엔티티 조회 쿼리가 추가로 N번 실행되는 것이 N+1 문제입니다.\n면접 답변: N+1 문제는 엔티티 목록을 1번 조회한 뒤 연관된 엔티티를 접근할 때마다 추가 쿼리가 N번 발생하는 문제로, 지연 로딩이든 즉시 로딩이든 생길 수 있습니다. 페치 조인, @EntityGraph, default_batch_fetch_size(배치 사이즈) 설정으로 해결합니다.\n꼬리 질문: 컬렉션 페치 조인과 페이징을 같이 쓰면? (메모리에서 페이징되어 위험, 배치 사이즈로 해결)'
  },
  {
    id: 'spring-jpa-fetch-join',
    topic: 'JPA · 성능',
    prompt: 'N+1 문제를 해결하기 위해 아래 JPQL의 빈칸에 들어갈 키워드(두 단어)를 쓰시오.',
    code: String.raw`@Query("select t from Team t join ______ t.members")
List<Team> findAllWithMembers();

// 연관된 members를 SQL 조인으로 한 번에 함께 조회하여 영속성 컨텍스트에 올린다.`,
    answers: ['fetch', 'join fetch', '페치 조인', 'Fetch Join', '페치', '패치 조인'],
    explain: 'join fetch를 쓰면 연관 엔티티를 SQL 한 번에 함께 조회합니다. 이것을 페치 조인이라 합니다.\n면접 답변: 페치 조인은 JPQL에서 join fetch로 연관 엔티티를 함께 조회해 N+1 문제를 해결하는 방법입니다. 다만 컬렉션 페치 조인은 페이징을 쓸 수 없고, 둘 이상의 컬렉션은 페치 조인할 수 없다는 제약이 있습니다.'
  },
  {
    id: 'spring-jpa-lazy-loading',
    topic: 'JPA · 연관관계',
    prompt: '다음 설명에 해당하는 로딩 전략을 쓰시오.',
    code: String.raw`@ManyToOne(fetch = FetchType.LAZY)
private Team team;

// Member 조회 시 Team은 가짜(프록시) 객체로 채워 두고,
// member.getTeam().getName()처럼 실제로 사용하는 시점에 DB를 조회한다.`,
    answers: ['지연 로딩', 'Lazy Loading', 'LAZY', '지연로딩', 'FetchType.LAZY', '레이지 로딩'],
    explain: 'FetchType.LAZY는 연관 엔티티를 프록시로 두었다가 실제 사용 시점에 조회하는 지연 로딩입니다.\n면접 답변: 지연 로딩은 연관 엔티티를 프록시로 두고 실제 접근할 때 쿼리를 날리는 방식이고, 즉시 로딩은 엔티티 조회 시 연관 엔티티까지 함께 조회합니다. 즉시 로딩은 예상치 못한 SQL과 N+1을 유발하므로, 실무에서는 모든 연관관계를 지연 로딩으로 두고 필요할 때 페치 조인을 씁니다.\n꼬리 질문: 트랜잭션 밖에서 지연 로딩 프록시를 초기화하면? (LazyInitializationException)'
  },
  {
    id: 'spring-jpa-manytoone-default-eager',
    topic: 'JPA · 연관관계',
    prompt: '@ManyToOne 연관관계의 기본 fetch 전략은 무엇인가? (LAZY 또는 EAGER)',
    code: String.raw`@Entity
public class Member {
    @ManyToOne            // fetch 속성을 지정하지 않음
    private Team team;
}
// @OneToMany의 기본값은 LAZY이다.`,
    answers: ['EAGER', 'FetchType.EAGER', '즉시 로딩', '즉시로딩', 'Eager Loading'],
    explain: '@ManyToOne, @OneToOne처럼 ~ToOne 관계의 기본값은 EAGER, @OneToMany, @ManyToMany처럼 ~ToMany 관계의 기본값은 LAZY입니다.\n면접 답변: ~ToOne 관계는 기본이 즉시 로딩이라 의도치 않은 조인이나 N+1이 생길 수 있습니다. 그래서 실무에서는 @ManyToOne(fetch = FetchType.LAZY)로 명시하는 것이 권장됩니다.'
  },
  {
    id: 'spring-jpa-detached',
    topic: 'JPA · 엔티티 상태',
    prompt: '다음 설명에 해당하는 JPA 엔티티의 상태를 쓰시오.',
    code: '한때 영속성 컨텍스트가 관리하던(영속 상태였던) 엔티티이지만, em.detach(), em.clear(), em.close() 또는 트랜잭션 종료로 더 이상 관리되지 않는 상태. 식별자 값은 가지고 있지만 변경 감지와 지연 로딩이 동작하지 않는다.',
    answers: ['준영속', '준영속 상태', 'Detached', 'detached 상태', '준영속상태'],
    explain: '영속 상태였다가 영속성 컨텍스트에서 분리된 상태를 준영속(detached)이라고 합니다.\n면접 답변: 엔티티 상태는 비영속(new), 영속(managed), 준영속(detached), 삭제(removed) 네 가지입니다. 준영속 엔티티는 식별자는 있지만 변경 감지가 동작하지 않으므로, 수정할 때는 merge보다 영속 엔티티를 다시 조회해 변경 감지로 처리하는 것이 권장됩니다.'
  },
  {
    id: 'spring-jpa-write-behind',
    topic: 'JPA · 영속성 컨텍스트',
    prompt: '다음 코드에서 INSERT SQL이 persist() 시점이 아닌 커밋 시점에 한꺼번에 실행되는 JPA 기능을 무엇이라 하는가?',
    code: String.raw`@Transactional
public void saveAll() {
    em.persist(memberA);   // INSERT SQL을 바로 보내지 않고 내부 SQL 저장소에 모아 둠
    em.persist(memberB);
    // 커밋(플러시) 시점에 모아 둔 INSERT 2개를 DB로 전송
}`,
    answers: ['쓰기 지연', 'Write-Behind', 'Write Behind', '트랜잭션을 지원하는 쓰기 지연', '쓰기지연', 'Transactional Write-Behind', '쓰기 지연 SQL 저장소'],
    explain: '영속성 컨텍스트는 SQL을 쓰기 지연 SQL 저장소에 모았다가 플러시 시점에 한꺼번에 보냅니다.\n면접 답변: 쓰기 지연은 persist 시점에 바로 SQL을 보내지 않고 모아 두었다가 트랜잭션 커밋(플러시) 시점에 DB로 전송하는 기능입니다. 이를 통해 JDBC 배치로 여러 쿼리를 한 번에 보내 성능을 최적화할 수 있습니다.\n꼬리 질문: IDENTITY 전략에서는 쓰기 지연이 되나? (아니다, ID를 알기 위해 persist 즉시 INSERT)'
  },
  {
    id: 'spring-jpa-lazy-init-exception',
    topic: 'JPA · 연관관계',
    prompt: '다음 코드의 마지막 줄에서 발생하는 예외 클래스 이름을 쓰시오. (OSIV는 꺼져 있다고 가정)',
    code: String.raw`// Service
@Transactional(readOnly = true)
public Member find(Long id) {
    return memberRepository.findById(id).orElseThrow();   // team은 LAZY
}

// Controller (트랜잭션 밖)
Member member = memberService.find(1L);
String teamName = member.getTeam().getName();   // 프록시 초기화 시도`,
    answers: ['LazyInitializationException', 'org.hibernate.LazyInitializationException', '지연 초기화 예외'],
    explain: '트랜잭션이 끝나 영속성 컨텍스트가 닫힌 뒤 지연 로딩 프록시를 초기화하려 하면 Hibernate가 LazyInitializationException을 던집니다.\n면접 답변: 지연 로딩 프록시는 영속성 컨텍스트가 살아 있을 때만 초기화할 수 있어서, 트랜잭션 밖에서 접근하면 LazyInitializationException이 발생합니다. 서비스 계층에서 페치 조인으로 필요한 데이터를 미리 조회하거나 DTO로 변환해 반환하는 방식으로 해결합니다.\n꼬리 질문: OSIV(Open Session In View)란? (영속성 컨텍스트를 뷰 렌더링까지 열어 두는 설정, 커넥션을 오래 잡는 단점)'
  }
];
