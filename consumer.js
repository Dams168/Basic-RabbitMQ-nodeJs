import amqp from 'amqplib';

// Inisialisasi koneksi dan channel
const init = async () => {
  const connection = await amqp.connect('amqp://localhost');
  const channel = await connection.createChannel();

  // Mendefinisikan nama queue yang akan dikonsumsi, harus sesuai dengan yang ada di producer.js
  // Jika queue belum ada, maka akan dibuat secara otomatis
  // Jika sudah ada, maka akan digunakan queue yang sudah ada tersebut
  const queue = 'Learn RabbitMQ';
  await channel.assertQueue(queue, {
    durable: true, // Pastikan properti durable disetel ke true agar queue bertahan meskipun server RabbitMQ dimulai ulang
  });

  // Mengkonsumsi pesan dari queue
  // Fungsi consume digunakan untuk menerima pesan dari queue yang telah ditentukan
  // Pesan yang diterima akan diproses dalam callback function
  // Parameter noAck disetel ke true untuk menandakan bahwa pesan telah diterima tanpa perlu konfirmasi lebih lanjut
  // Jika noAck disetel ke false, maka consumer harus mengirimkan ack secara eksplisit setelah memproses pesan
  // Dalam callback function, kita memeriksa apakah pesan ada, lalu mencetak isi pesan ke konsol, mengonversi dari Buffer ke string menggunakan toString()
  // Jika tidak ada pesan, fungsi akan mengembalikan tanpa melakukan apa-apa
  // Pesan yang diterima akan tetap berada di dalam queue hingga diakui (acknowledged) oleh consumer jika noAck disetel ke false
  channel.consume(
    queue,
    (message) => {
      if (!message) {
        return;
      }
      console.log(`Menerima pesan dari queue ${queue}: ${message.content.toString()}`);
    },
    //noAck adalah singkatan dari "no Acknowledgment", yang berarti bahwa pesan akan dianggap telah diterima tanpa perlu konfirmasi lebih lanjut dari consumer
    // Jika disetel ke true, RabbitMQ akan menganggap pesan telah diterima segera setelah dikirim ke consumer, tanpa menunggu konfirmasi dari consumer
    // Jika disetel ke false, consumer harus mengirimkan ack secara eksplisit setelah memproses pesan
    // Dalam contoh ini, kita menyetel noAck ke true untuk menyederhanakan proses konsumsi pesan
    // Namun, dalam aplikasi nyata, disarankan untuk menyetel noAck ke false dan mengirimkan ack setelah memproses pesan untuk memastikan keandalan pengiriman pesan
    // Hal ini penting terutama dalam sistem di mana kehilangan pesan tidak dapat diterima
    // Dengan noAck disetel ke false, jika consumer gagal memproses pesan, pesan tersebut akan tetap berada di dalam queue dan dapat dikonsumsi ulang
    // Ini membantu mencegah kehilangan data dan memastikan bahwa semua pesan diproses dengan benar
    { noAck: true },
  );
};

init().catch((error) => {
  console.error('Gagal menerima pesan:', error);
  process.exit(1);
});
