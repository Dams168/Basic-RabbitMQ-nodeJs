import amqp from 'amqplib';

//Apa itu RabbitMQ Producer?
//RabbitMQ Producer adalah komponen dalam arsitektur RabbitMQ yang bertanggung jawab untuk mengirim pesan ke antrian (queue).
//Producer membuat pesan dan mengirimkannya ke broker RabbitMQ, yang kemudian menyimpan pesan tersebut dalam antrian hingga dikonsumsi oleh konsumen (consumer).
//Producer dapat mengirim berbagai jenis pesan, mulai dari teks sederhana hingga data yang lebih kompleks dalam format seperti JSON atau XML.
//Producer biasanya digunakan dalam sistem terdistribusi untuk mengirim data atau perintah antar layanan secara asinkron, memungkinkan skalabilitas dan pemisahan tanggung jawab antara pengirim dan penerima pesan.

// Inisialisasi koneksi dan channel
const init = async () => {
  // Membuat koneksi ke RabbitMQ server
  const connection = await amqp.connect('amqp://localhost');
  // Membuat channel komunikasi, fungsi utama untuk mengirim dan menerima pesan melalui RabbitMQ
  const channel = await connection.createChannel();

  // Mendefinisikan nama queue dan pesan yang akan dikirim, perbuatan queue harus sesuai dengan yang ada di consumer.js
  // Jika queue belum ada, maka akan dibuat secara otomatis
  // Jika sudah ada, maka akan digunakan queue yang sudah ada tersebut
  const queue = 'Learn RabbitMQ';
  const msg = 'Hello RabbitMQ, Aku datang lagi !';

  // Membuat queue jika belum ada
  channel.assertQueue(queue, {
    durable: true, // Pastikan properti durable disetel ke true agar queue bertahan meskipun server RabbitMQ dimulai ulang
  });

  // Mengirim pesan ke queue
  // Pesan harus dalam bentuk Buffer, jadi kita perlu mengonversi string pesan ke Buffer menggunakan Buffer.from()
  // Fungsi sendToQueue digunakan untuk mengirim pesan ke queue yang telah ditentukan
  // Pesan yang dikirim akan disimpan dalam antrian hingga dikonsumsi oleh consumer
  channel.sendToQueue(queue, Buffer.from(msg));
  console.log(`Pesan telah dikirim: ${msg}`);

  // Menutup koneksi dan channel setelah beberapa saat untuk memastikan pesan terkirim sebelum koneksi ditutup
  setTimeout(async () => {
    await channel.close();
    await connection.close();
  }, 1000);
};

// Menjalankan inisialisasi dan menangani error jika terjadi
init().catch((error) => {
  console.log('Gagal Mengirim Pesan', error);
  process.exit(1);
});
