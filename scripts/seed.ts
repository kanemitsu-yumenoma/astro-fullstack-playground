import { db } from "../src/lib/server/db";
import { members } from "../src/lib/server/db/schema";

const seedMembers = [
  { name: "Yamada Taro", email: "yamada@example.com" },
  { name: "Tanaka Hanako", email: "tanaka@example.com" },
  { name: "Suzuki Jiro", email: "jiro@example.com" },
  { name: "Yamada Hanako", email: "hanako@example.com" },
  { name: "Sato Taro", email: "taro@yamada.jp" },
];

const generatedMembers = Array.from({ length: 45 }, (_, index) => ({
  name: `Test Member ${index + 1}`,
  email: `test${index + 1}@example.com`,
}));

async function main() {
  await db.insert(members).values([...seedMembers, ...generatedMembers]);

  console.log("テストデータを50件投入しました。");
}

main().catch((error) => {
  console.error("テストデータの投入に失敗しました。", error);
  process.exitCode = 1;
});
