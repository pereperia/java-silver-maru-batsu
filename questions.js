// 問題データ（自作のサンプル問題）
// t: 論点キー / p: 問い / x: 前提コード（任意） / c: 判定するコード / a: 正解（true=○） / r: 解説（1行）
// ○ = コンパイルできる／正しい　× = エラー／誤り
const TOPICS = {
  box: "ボクシングと型変換",
  var: "var の使い方",
  str: "String と StringBuilder",
  sw:  "switch 式",
  arr: "配列",
  ovr: "オーバーライドの戻り値",
  exc: "例外と catch",
  rec: "record"
};

const Q = [
  // ボクシングと型変換
  { t: "box", p: "コンパイルできる？", c: "long n = 10;", a: true,  r: "基本データ型同士は int → long に自動で広がる" },
  { t: "box", p: "コンパイルできる？", c: "Long n = 10;", a: false, r: "int → Long は不可。ボクシング先は型が一致している必要がある（10L ならOK）" },
  { t: "box", p: "コンパイルできる？", c: "Object o = 'a';", a: true,  r: "char → Character にボクシング → Object に広げる、はOK" },

  // var
  { t: "var", p: "メソッドの中。コンパイルできる？", c: "var list = new ArrayList<String>();", a: true,  r: "右辺から型が決まるのでOK" },
  { t: "var", p: "メソッドの中。コンパイルできる？", c: "var x;", a: false, r: "var は初期化が必須（型を推論できない）" },
  { t: "var", p: "コンパイルできる？", c: "class A { var name = \"a\"; }", a: false, r: "var はローカル変数専用。フィールドには使えない" },

  // String と StringBuilder
  { t: "str", p: "出力は \"ab\" になる？", c: "String s = \"a\";\ns.concat(\"b\");\nSystem.out.println(s);", a: false, r: "String は不変。戻り値を代入しないと s は \"a\" のまま" },
  { t: "str", p: "出力は \"ab\" になる？", c: "StringBuilder sb = new StringBuilder(\"a\");\nsb.append(\"b\");\nSystem.out.println(sb);", a: true,  r: "StringBuilder は自分自身を書き換える" },
  { t: "str", p: "true が出力される？", c: "String a = \"java\";\nString b = \"java\";\nSystem.out.println(a == b);", a: true,  r: "同じリテラルは同じオブジェクトを共有する（文字列プール）" },

  // switch 式
  { t: "sw", p: "コンパイルできる？", c: "int n = 1;\nString s = switch (n) {\n  case 1 -> \"one\";\n  case 2 -> \"two\";\n};", a: false, r: "switch 式は全パターンを網羅する必要がある（default が必要）" },
  { t: "sw", p: "コンパイルできる？", c: "int n = 1;\nint r = switch (n) {\n  case 1 -> 10;\n  default -> { yield 0; }\n};", a: true,  r: "ブロックで値を返すときは yield を使う" },
  { t: "sw", p: "コンパイルできる？", c: "int n = 1;\nint r = switch (n) {\n  case 1 -> 10;\n  default -> { return 0; }\n};", a: false, r: "switch 式のブロックから値を返すのは return ではなく yield" },

  // 配列
  { t: "arr", p: "コンパイルできる？", c: "int[] a = new int[3];", a: true,  r: "要素数を指定して生成。中身は 0 で初期化される" },
  { t: "arr", p: "コンパイルできる？", c: "int[] a = new int[3]{1, 2, 3};", a: false, r: "初期化子を書くときは要素数を指定できない" },
  { t: "arr", p: "コンパイルできる？", c: "int[][] a = new int[2][];", a: true,  r: "多次元配列は最初の次元だけ指定すればよい" },

  // オーバーライドの戻り値
  { t: "ovr", p: "オーバーライドとしてコンパイルできる？", x: "class P { Number get() { return 1; } }", c: "class C extends P { Integer get() { return 1; } }", a: true,  r: "戻り値は親と同じか子の型ならOK（共変戻り値）" },
  { t: "ovr", p: "オーバーライドとしてコンパイルできる？", x: "class P { long get() { return 1; } }", c: "class C extends P { int get() { return 1; } }", a: false, r: "基本データ型の戻り値は完全一致のみ" },
  { t: "ovr", p: "オーバーライドとしてコンパイルできる？", x: "class P { public void run() {} }", c: "class C extends P { void run() {} }", a: false, r: "アクセス修飾子を狭めることはできない" },

  // 例外と catch
  { t: "exc", p: "コンパイルできる？", c: "try { }\ncatch (Exception e) { }\ncatch (RuntimeException e) { }", a: false, r: "親の例外を先に catch すると、子の catch に到達できない" },
  { t: "exc", p: "コンパイルできる？", c: "try { }\ncatch (IOException e) { }", a: false, r: "try 内で投げられないチェック例外は catch できない" },
  { t: "exc", p: "コンパイルできる？", c: "try { }\ncatch (IllegalArgumentException | IllegalStateException e) { }", a: true,  r: "親子関係のない例外ならマルチキャッチでまとめられる" },

  // record
  { t: "rec", p: "コンパイルできる？", c: "record Point(int x, int y) { }", a: true,  r: "コンストラクタ・アクセサ・equals などが自動で作られる" },
  { t: "rec", p: "p.x() で値を取り出せる？", x: "record Point(int x, int y) { }", c: "Point p = new Point(1, 2);\nint v = p.x();", a: true,  r: "record のアクセサは getX() ではなく x()" },
  { t: "rec", p: "コンパイルできる？", c: "record Point(int x) {\n  void move() { x = 5; }\n}", a: false, r: "record のフィールドは final。書き換えられない" }
];
