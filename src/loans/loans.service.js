import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

// Error validasi 422 dengan format { message, errors }
function invalid(field, message) {
  return new UnprocessableEntityException({
    message: 'Data yang dikirim tidak valid',
    errors: { [field]: [message] },
  });
}

// Mengambil bagian tanggal (YYYY-MM-DD) dari teks tanggal
const onlyDate = (value) => String(value).slice(0, 10);

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loansRepository, booksRepository) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
  }

  // Bentuk data yang dibaca ReactJS: peminjaman beserta buku dan pengguna (tanpa password)
  toResponse(loan) {
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: loan.tanggal_pinjam,
      tanggal_kembali: loan.tanggal_kembali ?? null,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      ...(loan.book !== undefined && {
        book: loan.book
          ? {
              id: loan.book.id,
              judul: loan.book.judul,
              penulis: loan.book.penulis,
              penerbit: loan.book.penerbit,
              tahun_terbit: loan.book.tahun_terbit,
              stok: loan.book.stok,
            }
          : null,
      }),
      ...(loan.user !== undefined && {
        user: loan.user ? { id: loan.user.id, name: loan.user.name, email: loan.user.email } : null,
      }),
    };
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({ where: { id: Number(id) || 0 } });
    if (!loan) throw new NotFoundException('Data peminjaman tidak ditemukan');
    return loan;
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.findEntity(id);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin untuk mengubah atau menghapus peminjaman ini');
    }
    return loan;
  }

  async findAll() {
    const loans = await this.loansRepository.find({
      relations: { book: true, user: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, userId) {
    if (!(await this.booksRepository.findOne({ where: { id: data.book_id } }))) {
      throw invalid('book_id', 'Buku tidak ditemukan');
    }
    if (data.tanggal_kembali && onlyDate(data.tanggal_kembali) < onlyDate(data.tanggal_pinjam)) {
      throw invalid('tanggal_kembali', 'Tanggal kembali tidak boleh lebih awal dari tanggal pinjam');
    }
    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: data.book_id,
        user_id: Number(userId), // otomatis dari token, bukan dari request
        tanggal_pinjam: onlyDate(data.tanggal_pinjam),
        tanggal_kembali: data.tanggal_kembali ? onlyDate(data.tanggal_kembali) : null,
        status: data.status ?? 'Dipinjam',
      }),
    );
    return this.toResponse(await this.findEntity(loan.id));
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    if (data.book_id !== undefined) {
      if (!(await this.booksRepository.findOne({ where: { id: data.book_id } }))) {
        throw invalid('book_id', 'Buku tidak ditemukan');
      }
      loan.book_id = data.book_id;
    }
    if (data.tanggal_pinjam !== undefined) loan.tanggal_pinjam = onlyDate(data.tanggal_pinjam);
    if (data.tanggal_kembali !== undefined) {
      loan.tanggal_kembali = data.tanggal_kembali ? onlyDate(data.tanggal_kembali) : null;
    }
    if (data.status !== undefined) loan.status = data.status;
    await this.loansRepository.save(loan);
    return this.toResponse(await this.findEntity(loan.id));
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
