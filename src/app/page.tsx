import { db } from '@/db';
import { usersTable } from '@/db/schema';

export default async function HomePage() {
  const users = await db.select().from(usersTable);

  return (
    <main>
      <h1>ユーザー一覧</h1>
      <ul>
        {users.map((user) => (
          <li key={user.id}>{user.name} ({user.email})</li>
        ))}
      </ul>
    </main>
  );
}