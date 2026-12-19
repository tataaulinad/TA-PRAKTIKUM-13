import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsOptional } from 'class-validator';
import { emptyToNull, toNumber } from '../../common/transforms';

export class CreateLoanDto {
  @Transform(toNumber)
  @IsInt({ message: 'Buku wajib dipilih' })
  book_id;

  @IsDateString({}, { message: 'Tanggal pinjam wajib diisi dengan format tanggal yang benar' })
  tanggal_pinjam;

  @IsOptional()
  @Transform(emptyToNull)
  @IsDateString({}, { message: 'Tanggal kembali harus berformat tanggal yang benar' })
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], { message: 'Status harus Dipinjam atau Dikembalikan' })
  status;
}
