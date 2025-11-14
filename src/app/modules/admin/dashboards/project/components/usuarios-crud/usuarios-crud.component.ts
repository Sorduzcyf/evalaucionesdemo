import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../project.service';

@Component({
    selector: 'app-usuarios-crud',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './usuarios-crud.component.html'
})
export class UsuariosCrudComponent implements OnInit {

    usuarios: any[] = [];
    form: FormGroup;
    editing: boolean = false;
    selectedId: number | null = null;

    constructor(
        private fb: FormBuilder,
        private service: ProjectService
    ) {
        this.form = this.fb.group({
            nombre: ['', Validators.required],
            correo: ['', [Validators.required, Validators.email]],
            contrasena_hash: ['', Validators.required],
            activo: [true],
            id_status: [1]
        });
    }

    ngOnInit(): void {
        this.getUsers();
    }

    getUsers(): void {
        this.service.getUsuarios().subscribe(r => {
            this.usuarios = r;
        });
    }

    create(): void {
        if (this.form.invalid) return;

        this.service.createUsuario(this.form.value).subscribe(() => {
            this.form.reset({ activo: true, id_status: 1 });
            this.getUsers();
        });
    }

    edit(user: any): void {
        this.editing = true;
        this.selectedId = user.id_usuario;

        this.form.patchValue({
            nombre: user.nombre,
            correo: user.correo,
            contrasena_hash: '',  // nunca cargar contraseñas existentes
            activo: user.activo,
            id_status: user.id_status
        });
    }

    update(): void {
        if (!this.selectedId) return;

        const body = {
            ...this.form.value,
            contrasena_hash: this.form.value.contrasena_hash || undefined
        };

        this.service.updateUsuario(this.selectedId, body).subscribe(() => {
            this.editing = false;
            this.selectedId = null;
            this.form.reset({ activo: true, id_status: 1 });
            this.getUsers();
        });
    }

    delete(id: number): void {
        this.service.deleteUsuario(id).subscribe(() => {
            this.getUsers();
        });
    }

    cancel(): void {
        this.editing = false;
        this.selectedId = null;
        this.form.reset({ activo: true, id_status: 1 });
    }
}
