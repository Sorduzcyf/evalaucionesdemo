import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectService {
    private _data: BehaviorSubject<any> = new BehaviorSubject(null);

    // URL de tu DataSnap Delphi REST
    private api = 'http://localhost:8080/datasnap/rest/TSvrMetodos/';

    constructor(private _httpClient: HttpClient) {}

    // ============================================================
    // GET ORIGINAL (NO SE TOCA)
    // ============================================================
    get data$(): Observable<any> {
        return this._data.asObservable();
    }

    getData(): Observable<any> {
        return this._httpClient.get('api/dashboards/project').pipe(
            tap((response: any) => {
                this._data.next(response);
            })
        );
    }

    // ============================================================
    // CRUD EVALUACIONES 360
    // ============================================================

    /* -----------------------
       EVALUACIONES
    ------------------------- */

    getEvaluaciones(): Observable<any[]> {
        return this._httpClient.get<any[]>(`${this.api}GetEvaluaciones`);
    }

    // 🔧 Ajustado: el método real del backend se llama InsertEvaluacion
    createEvaluacion(body: any): Observable<any> {
        return this._httpClient.post(`${this.api}InsertEvaluacion`, body);
    }

    // 🔧 Nuevo: en caso de que se necesite crear asociaciones entre evaluación y competencias
    createEvaluacionCompetencias(body: any): Observable<any> {
        return this._httpClient.post(`${this.api}InsertEvaluacionCompetencias`, body);
    }

    getTiposEvaluacion(): Observable<any[]> {
        return this._httpClient.get<any[]>(`${this.api}GetTipoEvaluacion`);
    }

    updateEvaluacion(id: number, body: any): Observable<any> {
        return this._httpClient.put(`${this.api}UpdateEvaluacion/${id}`, body);
    }

    deleteEvaluacion(id: number): Observable<any> {
        return this._httpClient.delete(`${this.api}DeleteEvaluacion/${id}`);
    }

    /* -----------------------
       USUARIOS
    ------------------------- */

    getUsuarios(): Observable<any[]> {
        return this._httpClient.get<any[]>(`${this.api}GetUsuarios`);
    }

    createUsuario(body: any): Observable<any> {
        return this._httpClient.post(`${this.api}CreateUsuario`, body);
    }

    updateUsuario(id: number, body: any): Observable<any> {
        return this._httpClient.put(`${this.api}UpdateUsuario/${id}`, body);
    }

    deleteUsuario(id: number): Observable<any> {
        return this._httpClient.delete(`${this.api}DeleteUsuario/${id}`);
    }

    /* -----------------------
       COMPETENCIAS
    ------------------------- */

    getCompetencias(): Observable<any[]> {
        return this._httpClient.get<any[]>(`${this.api}GetCompetencias`);
    }

    createCompetencia(body: any): Observable<any> {
        return this._httpClient.post(`${this.api}CreateCompetencia`, body);
    }

    updateCompetencia(id: number, body: any): Observable<any> {
        return this._httpClient.put(`${this.api}UpdateCompetencia/${id}`, body);
    }

    deleteCompetencia(id: number): Observable<any> {
        return this._httpClient.delete(`${this.api}DeleteCompetencia/${id}`);
    }

    /* -----------------------
       ASIGNACIÓN DE EVALUADORES
    ------------------------- */

    getEvaluados(): Observable<any[]> {
        return this._httpClient.get<any[]>(`${this.api}GetEvaluados`);
    }

    createEvaluado(body: any): Observable<any> {
        return this._httpClient.post(`${this.api}CreateEvaluado`, body);
    }

    deleteEvaluado(id: number): Observable<any> {
        return this._httpClient.delete(`${this.api}DeleteEvaluado/${id}`);
    }

    getAsignaciones(): Observable<any[]> {
        return this._httpClient.get<any[]>(`${this.api}GetAsignaciones`);
    }

    createAsignacion(body: any): Observable<any> {
        return this._httpClient.post(`${this.api}CreateAsignacion`, body);
    }

    deleteAsignacion(id: number): Observable<any> {
        return this._httpClient.delete(`${this.api}DeleteAsignacion/${id}`);
    }

    /* -----------------------
       REPORTES / CONSOLIDADO
    ------------------------- */

    getConsolidado(filtros: any): Observable<any[]> {
        const params = new HttpParams()
            .set('id_evaluacion', filtros.id_evaluacion ?? '')
            .set('id_usuario_evaluado', filtros.id_usuario_evaluado ?? '')
            .set('id_competencia', filtros.id_competencia ?? '');

        return this._httpClient.get<any[]>(`${this.api}GetConsolidado`, { params });
    }

    /* -----------------------
       PREGUNTAS
    ------------------------- */
    getPreguntas(): Observable<any[]> {
        return this._httpClient.get<any[]>(`${this.api}GetPreguntas`);
    }

    createPregunta(body: any): Observable<any> {
        return this._httpClient.post(`${this.api}CreatePregunta`, body);
    }

    updatePregunta(id: number, body: any): Observable<any> {
        return this._httpClient.put(`${this.api}UpdatePregunta/${id}`, body);
    }

    deletePregunta(id: number): Observable<any> {
        return this._httpClient.delete(`${this.api}DeletePregunta/${id}`);
    }
}
