import { Component, OnInit } from '@angular/core';
import { Pais } from '../../models/pais.model';
import { PaisesService } from '../../services/paises.service';

@Component({
    selector: 'app-regiones',
    templateUrl: './regiones.page.html',
    styleUrls: ['./regiones.page.scss'],
    standalone: false,
})
export class RegionesPage implements OnInit {
    regiones = ['América', 'Europa', 'Asia', 'África', 'Oceanía'];
    regionSeleccionada = 'América';
    terminoBusqueda: string = '';
    paises: Pais[] = [];
    paisesRegion: Pais[] = [];
    cargando = true;
    error = false;

    constructor(private paisesService: PaisesService) { }

    ngOnInit(): void {
        this.cargarPaises();
    }

    cargarPaises(): void {
        this.cargando = true;
        this.error = false;
        this.paisesService.obtenerPaises().subscribe({
            next: (datos: Pais[]) => {
                this.paises = datos.sort((a, b) =>
                    a.nombre.localeCompare(b.nombre, 'es')
                );
                this.filtrarPorRegion();
                this.cargando = false;
            },
            error: () => {
                this.error = true;
                this.cargando = false;
            },
        });
    }

    cambiarRegion(event: Event): void {
        const customEvent = event as CustomEvent<{ value?: string }>;
        const nuevaRegion = customEvent.detail?.value;
        if (!nuevaRegion) {
            return;
        }
        this.regionSeleccionada = nuevaRegion;
        this.filtrarPorRegion();
    }

    filtrarPorRegion(): void {
        const texto = this.normalizar(this.terminoBusqueda.trim());

        this.paisesRegion = this.paises.filter(
            (p) =>
                p.region === this.regionSeleccionada &&
                (this.normalizar(p.nombre).includes(texto) ||
                    this.normalizar(p.capital).includes(texto))
        );
    }
    private normalizar(texto: string): string {
        return texto
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    }
}
