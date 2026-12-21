import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { usersTable } from '@/db/schema';

export default async function HomePage() {
  const users = await db.select().from(usersTable);

  async function deleteUser(formData: FormData) {
    'use server';

    const id = Number(formData.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('Invalid user id');
    }

    await db.delete(usersTable).where(eq(usersTable.id, id));
    revalidatePath('/');
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4">
      <section className="w-full max-w-md">
        <h1 className="mb-6 text-center text-2xl font-bold">ユーザー一覧</h1>

        <ul className="space-y-3">
          {users.map((user) => (
            <li
              key={user.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white px-4 py-3 text-left shadow-sm dark:border-neutral-700 dark:bg-neutral-900"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{user.name}</p>
                <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                  {user.email}
                </p>
              </div>

              <form action={deleteUser}>
                <input type="hidden" name="id" value={user.id} />
                <button
                  type="submit"
                  className="shrink-0 rounded-md bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-600"
                >
                  削除
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
