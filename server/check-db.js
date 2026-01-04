import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

async function checkTables() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('❌ DATABASE_URL 未设置');
    process.exit(1);
  }

  let connection;
  try {
    connection = await mysql.createConnection(connectionString);
    const db = drizzle(connection);

    console.log('✅ 数据库连接成功');

    // 检查 reviews 表是否存在
    const [reviewsCheck] = await connection.query(`SHOW TABLES LIKE 'reviews'`);

    if (reviewsCheck.length === 0) {
      console.log('❌ reviews 表不存在');
      console.log('\n请在 TiDB Cloud 控制台执行以下 SQL：\n');
      console.log(`CREATE TABLE \`reviews\` (
	\`id\` int AUTO_INCREMENT NOT NULL,
	\`userId\` int NOT NULL,
	\`fileId\` int,
	\`title\` varchar(255) NOT NULL,
	\`slug\` varchar(255) NOT NULL,
	\`category\` enum('books','movies','music','games') NOT NULL,
	\`content\` text NOT NULL,
	\`author\` varchar(100) NOT NULL,
	\`rating\` int DEFAULT 0,
	\`year\` int,
	\`coverImage\` text,
	\`tags\` text,
	\`published\` enum('draft','published') NOT NULL DEFAULT 'draft',
	\`createdAt\` timestamp NOT NULL DEFAULT (now()),
	\`updatedAt\` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT \`reviews_id\` PRIMARY KEY(\`id\`),
	CONSTRAINT \`reviews_slug_unique\` UNIQUE(\`slug\`)
);`);
    } else {
      console.log('✅ reviews 表已存在');
    }

    // 列出所有表
    const [allTables] = await connection.query(`SHOW TABLES`);
    console.log('\n当前数据库的所有表:');
    allTables.forEach(t => console.log('  -', Object.values(t)[0]));

  } catch (error) {
    console.error('❌ 错误:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkTables();
