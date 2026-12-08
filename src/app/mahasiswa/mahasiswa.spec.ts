import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Mahasiswa } from './mahasiswa';

describe('Mahasiswa', () => {
  const tabulatorMock = class {
    constructor(_selector: string, _options: unknown) {}

    replaceData(): Promise<void> {
      return Promise.resolve();
    }

    setData(): Promise<void> {
      return Promise.resolve();
    }

    destroy(): void {}

    setFilter(): void {}

    clearFilter(): void {}

    redraw(): void {}
  };

  const originalTabulator = (window as any).Tabulator;

  let component: Mahasiswa;
  let fixture: ComponentFixture<Mahasiswa>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    (window as any).Tabulator = tabulatorMock;

    await TestBed.configureTestingModule({
      imports: [Mahasiswa],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Mahasiswa);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpTestingController.verify();
    (window as any).Tabulator = originalTabulator;
  });

  it('should create', () => {
    fixture.detectChanges();
    httpTestingController
      .expectOne('https://stmikpontianak.cloud/011100862/tampilMahasiswa.php')
      .flush([]);
    expect(component).toBeTruthy();
  });

  it('should add a mahasiswa and refresh the table', () => {
    fixture.detectChanges();
    httpTestingController
      .expectOne('https://stmikpontianak.cloud/011100862/tampilMahasiswa.php')
      .flush([]);

    const setValue = (id: string, value: string) => {
      const element = document.getElementById(id) as HTMLInputElement | HTMLSelectElement;
      element.value = value;
    };

    setValue('nimText', '123456');
    setValue('namaText', 'Budi');
    setValue('jenisKelaminSelect', 'Laki-laki');
    setValue('jpSelect', 'S1');
    setValue('tempatLahirText', 'Pontianak');
    setValue('tanggalLahirText', '2000-01-01');
    setValue('alamatText', 'Jl. Test');
    setValue('statusNikahSelect', 'Belum Menikah');
    setValue('tahunMasukText', '2024');

    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    (window as any).bootstrap = {
      Modal: {
        getOrCreateInstance: () => ({ hide: () => {} }),
      },
    };

    component.postRecord(new Event('submit'));

    const addRequest = httpTestingController.expectOne((request) =>
      request.urlWithParams.startsWith('https://stmikpontianak.cloud/011100862/tambahMahasiswa.php?'),
    );
    addRequest.flush({ status: 'success', message: 'Data berhasil ditambahkan' });

    httpTestingController
      .expectOne('https://stmikpontianak.cloud/011100862/tampilMahasiswa.php')
      .flush([]);

    expect(alertSpy).toHaveBeenCalledWith('success --> Data berhasil ditambahkan');
    alertSpy.mockRestore();
  });
});