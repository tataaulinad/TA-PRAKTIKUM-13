import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { toNumber, trim } from '../../common/transforms';

// Semua field opsional karena pengguna boleh mengubah sebagian data saja
export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  penulis;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  penerbit;

  @IsOptional()
  @Transform(toNumber)
  @IsInt({ message: 'Tahun terbit harus berupa angka bulat' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @Max(2100, { message: 'Tahun terbit maksimal 2100' })
  tahun_terbit;

  @IsOptional()
  @Transform(toNumber)
  @IsInt({ message: 'Stok harus berupa angka bulat.' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;

  // Dikirim ReactJS saat mengubah buku (method spoofing)
  @IsOptional()
  @IsIn(['PATCH'])
  _method;
}
