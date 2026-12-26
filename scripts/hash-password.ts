/** CLI utility (`bun run hash-password`) that outputs a 256 MB-safe Argon2id hash for `.env`. */
const password = process.argv.slice(2).join(' ');

if (!password) {
  console.error('Usage: bun run hash-password "your-strong-password"');
  process.exit(1);
}

const hash = await Bun.password.hash(password, {
  algorithm: 'argon2id',
  memoryCost: 12288,
  timeCost: 3,
});

console.log('\nGenerated Argon2id hash for .env:\n');
console.log(`ADMIN_PASSWORD='${hash}'\n`);

export {};

