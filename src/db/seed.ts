import { db } from './index';
import { usersTable } from './schema';

const seedUsers: (typeof usersTable.$inferInsert)[] = [
  { name: '山田 太郎', age: 28, email: 'taro.yamada@example.com' },
  { name: '佐藤 花子', age: 32, email: 'hanako.sato@example.com' },
  { name: '鈴木 一郎', age: 41, email: 'ichiro.suzuki@example.com' },
  { name: '田中 美咲', age: 24, email: 'misaki.tanaka@example.com' },
  { name: '高橋 健太', age: 35, email: 'kenta.takahashi@example.com' },
  { name: '伊藤 さくら', age: 29, email: 'sakura.ito@example.com' },
  { name: '渡辺 大輔', age: 38, email: 'daisuke.watanabe@example.com' },
  { name: '中村 結衣', age: 26, email: 'yui.nakamura@example.com' },
  { name: '小林 翔太', age: 31, email: 'shota.kobayashi@example.com' },
  { name: '加藤 愛', age: 27, email: 'ai.kato@example.com' },
];

async function main() {
  const insertedUsers = db
    .insert(usersTable)
    .values(seedUsers)
    .onConflictDoNothing()
    .returning()
    .all();

  console.log(`seed完了: ${insertedUsers.length}件のユーザーを追加しました。`);
}

main().catch((error) => {
  console.error('seedに失敗しました。', error);
  process.exit(1);
});
