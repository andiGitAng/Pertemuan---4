import { AfterViewInit, Component, Renderer2 } from '@angular/core';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';
import { HttpClient } from '@angular/common/http';

declare const Tabulator: any;
declare const bootstrap: any;

@Component({
  imports: [Header, Sidebar, Footer],
  selector: 'app-mahasiswa',
  styleUrl: './mahasiswa.css',
  templateUrl: './mahasiswa.html',
})
export class Mahasiswa implements AfterViewInit {
  table1: any;

  constructor(private http: HttpClient, private renderer: Renderer2) {}

  ngAfterViewInit(): void {
    this.renderer.removeClass(document.body, 'sidebar-open');
    this.renderer.addClass(document.body, 'sidebar-collapse');

    this.bindMahasiswa();
  }

  bindMahasiswa(): void {
    this.http
      .get('https://stmikpontianak.cloud/011100862/tampilMahasiswa.php')
      .subscribe((data: any) => {
        const isMobile = window.innerWidth < 768;

        const formattedData = data.map((mhs: any) => ({
          ...mhs,
          TempatTanggalLahir: `${mhs.TempatLahir}, ${mhs.TanggalLahir}`,
        }));

        if (!this.table1) {
          this.table1 = new Tabulator('#tabulator-mahasiswa', {
            data: formattedData,
            layout: 'fitColumns',
            responsiveLayout: 'collapse',
            responsiveLayoutCollapseStartOpen: false,
            responsiveLayoutCollapseFormatter: (data: any[]) => {
              const table = document.createElement('table');
              table.className = 'table table-sm table-borderless mb-0 ms-3';
              data.forEach((col: any) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td class="fw-bold" style="width: 140px;">${col.title}</td><td>${col.value}</td>`;
                table.appendChild(tr);
              });
              return table;
            },
            pagination: 'local',
            paginationSize: 10,
            paginationSizeSelector: [10, 25, 50, 100, true],
            columns: [
              {
                formatter: 'responsiveCollapse',
                width: 40,
                minWidth: 40,
                hozAlign: 'center',
                resizable: false,
                headerSort: false,
                visible: isMobile,
              },
              { title: 'NIM', field: 'NIM', responsive: 0, minWidth: 110 },
              { title: 'Nama', field: 'Nama', responsive: 1, minWidth: isMobile ? 9999 : 150 },
              {
                title: 'Jenis Kelamin',
                field: 'JenisKelamin',
                responsive: 2,
                minWidth: isMobile ? 9999 : 130,
                formatter: (cell: any) => {
                  const val = (cell.getValue() || '').toLowerCase();
                  return val === 'perempuan'
                    ? `Perempuan <i class="bi bi-gender-female text-danger"></i>`
                    : `Laki-laki <i class="bi bi-gender-male text-primary"></i>`;
                },
              },
              {
                title: 'Tempat, Tgl Lahir',
                field: 'TempatTanggalLahir',
                responsive: 3,
                minWidth: isMobile ? 9999 : 170,
              },
              { title: 'JP', field: 'JP', responsive: 4, minWidth: isMobile ? 9999 : 80 },
              { title: 'Alamat', field: 'Alamat', responsive: 5, minWidth: isMobile ? 9999 : 180 },
              { title: 'Status', field: 'StatusNikah', responsive: 6, minWidth: isMobile ? 9999 : 110 },
              { title: 'Tahun Masuk', field: 'TahunMasuk', responsive: 7, minWidth: isMobile ? 9999 : 110 },
            ],
          });
        } else {
          this.table1.replaceData(formattedData);
        }
      });
  }

  postRecord(event?: Event): void {
    event?.preventDefault();

    const getVal = (id: string) =>
      (document.getElementById(id) as HTMLInputElement | HTMLSelectElement)?.value?.trim() || '';

    const alamat = getVal('alamatText');
    const jenisKelamin = getVal('jenisKelaminSelect');
    const jp = getVal('jpSelect');
    const nama = getVal('namaText');
    const nim = getVal('nimText');
    const statusNikah = getVal('statusNikahSelect');
    const tahunMasuk = getVal('tahunMasukText');
    const tanggalLahir = getVal('tanggalLahirText');
    const tempatLahir = getVal('tempatLahirText');

    if (!nim || !nama || !tempatLahir || !tanggalLahir || !alamat || !tahunMasuk) {
      alert('Semua data wajib diisi!');
      return;
    }

    const url =
      'https://stmikpontianak.cloud/011100862/tambahMahasiswa.php?' +
      'alamat=' + encodeURIComponent(alamat) +
      '&jenisKelamin=' + encodeURIComponent(jenisKelamin) +
      '&jp=' + encodeURIComponent(jp) +
      '&nama=' + encodeURIComponent(nama) +
      '&nim=' + encodeURIComponent(nim) +
      '&statusPernikahan=' + encodeURIComponent(statusNikah) +
      '&tahunMasuk=' + encodeURIComponent(tahunMasuk) +
      '&tanggalLahir=' + encodeURIComponent(tanggalLahir) +
      '&tempatLahir=' + encodeURIComponent(tempatLahir);

    this.http.get(url).subscribe({
      next: (data: any) => {
        alert(data.status + ' --> ' + data.message);

        if (data.status === 'ok' || data.status === 'success') {
          this.bindMahasiswa();

          const modalEl = document.getElementById('tambahModal');
          if (modalEl && typeof bootstrap !== 'undefined') {
            bootstrap.Modal.getOrCreateInstance(modalEl).hide();
          }
        }
      },
      error: () => {
        alert('Gagal menyimpan data. Periksa koneksi atau data yang dikirim.');
      },
    });
  }

  onSearch(event: Event): void {
    const keyword = ((event.target as HTMLInputElement)?.value || '').trim();
    if (!this.table1) {
      return;
    }
    if (!keyword) {
      this.table1.clearFilter();
      return;
    }

    const keywordLower = keyword.toLowerCase();
    this.table1.setFilter((data: any) =>
      String(data.NIM || '').toLowerCase().includes(keywordLower) ||
      String(data.Nama || '').toLowerCase().includes(keywordLower),
    );
  }

  refreshMahasiswa(): void {
    const searchInput = document.getElementById('searchMahasiswa') as HTMLInputElement | null;
    if (searchInput) {
      searchInput.value = '';
    }

    if (this.table1) {
      this.table1.clearFilter();
    }

    this.bindMahasiswa();
  }
}
