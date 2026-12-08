import { Scene } from '@babylonjs/core/scene';
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector2, Vector3 } from '@babylonjs/core/Maths/math.vector';

import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData';

const BASE_URL = import.meta.env.BASE_URL || '/';

class Renderer {
    constructor(canvas, engine, material_callback, ground_mesh_callback) {
        this.canvas = canvas;
        this.engine = engine;
        this.scenes = [
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.015, 0.02, 0.035, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.08, 0.08, 0.10),
                lights: [],
                models: []
            }
        ];
        this.active_scene = 0;
        this.active_light = 0;
        this.shading_alg = 'gouraud';

        this.scenes.forEach((scene, idx) => {
            scene.materials = material_callback(scene.scene);
            scene.ground_mesh = ground_mesh_callback(scene.scene, scene.ground_subdivisions);
            this['createScene'+ idx](idx);
        });

        window.addEventListener('keydown', (event) => {
            let light = this.scenes[this.active_scene].lights[this.active_light];
            let step = 0.25;
            switch (event.key.toLowerCase()) {
                case 'a': light.position.x -= step; break;
                case 'd': light.position.x += step; break;
                case 'f': light.position.y -= step; break;
                case 'r': light.position.y += step; break;
                case 'w': light.position.z -= step; break;
                case 's': light.position.z += step; break;
            }
        });
    }

    createIcosahedron(scene) {

        // Golden ratio
        let t = (1 + Math.sqrt(5)) / 2;

        // 12 vertices
        let positions = [
            -1, t, 0,  // Vertex 0
            1, t, 0,  // Vertex 1
            -1, -t, 0,  // Vertex 2
            1, -t, 0,  // Vertex 3

            0, -1, t,  // Vertex 4
            0, 1, t,  // Vertex 5
            0, -1, -t,  // Vertex 6
            0, 1, -t,  // Vertex 7

            t, 0, -1,  // Vertex 8
            t, 0, 1,  // Vertex 9
            -t, 0, -1,  // Vertex 10
            -t, 0, 1   // Vertex 11
        ];

        // 20 triangular faces
        let indices = [
            0, 11, 5,
            0, 5, 1,
            0, 1, 7,
            0, 7, 10,
            0, 10, 11,

            1, 5, 9,
            5, 11, 4,
            11, 10, 2,
            10, 7, 6,
            7, 1, 8,

            3, 9, 4,
            3, 4, 2,
            3, 2, 6,
            3, 6, 8,
            3, 8, 9,

            4, 9, 5,
            2, 4, 11,
            6, 2, 10,
            8, 6, 7,
            9, 8, 1
        ];

        // find surface normals
        let normals = [];

        VertexData.ComputeNormals(
            positions,
            indices,
            normals,
            { useRightHandedSystem: true }
        );

        // Texture coordinates
        let uvs = [];

        for (let i = 0; i < 12; i++) {
            uvs.push(0.0, 0.0);
        }

        // Create vertex data
        let vertexData = new VertexData();

        vertexData.positions = positions;
        vertexData.indices = indices;
        vertexData.normals = normals;
        vertexData.uvs = uvs;

        // Create custom mesh
        let icosahedron = new Mesh('icosahedron', scene);

        vertexData.applyToMesh(icosahedron);

        // Give each triangular face its own normal
        icosahedron.convertToFlatShadedMesh();

        return icosahedron;
    }

    createScene0(scene_idx) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 14.0, 22.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 0.0, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);

        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create point light sources
        let light0 = new PointLight('light0', new Vector3(-4.0, 4.0, 5.0), scene);
        light0.diffuse = new Color3(0.95, 0.60, 0.32);
        light0.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(4.0, 2.0, 3.0), scene);
        light1.diffuse = new Color3(0.18, 0.40, 0.85);
        light1.specular = new Color3(0.18, 0.40, 0.85);
        current_scene.lights.push(light1);

        let light2 = new PointLight('light2', new Vector3(0.0, 3.0, -4.0), scene);
        light2.diffuse = new Color3(0.65, 0.15, 0.85);
        light2.specular = new Color3(0.65, 0.15, 0.85);
        current_scene.lights.push(light2);

        let light3 = new PointLight('light3', new Vector3(0.0, 6.0, 0.0), scene);
        light3.diffuse = new Color3(0.18, 0.18, 0.22);
        light3.specular = new Color3(0.18, 0.18, 0.22);
        current_scene.lights.push(light3);



        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let floor_texture = new Texture(BASE_URL + 'textures/floor.jpg', scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(1.0, 1.0, 1.0),
            mat_texture: floor_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 0.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];

        //  icosahedron
        let icosahedron = this.createIcosahedron(scene);

        icosahedron.scaling = new Vector3(0.5, 0.5, 0.5);
        icosahedron.position = new Vector3(0.0, 0.809, 0.0);

        icosahedron.metadata = {
            mat_color: new Color3(0.6, 0.6, 0.6),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 32,
            texture_scale: new Vector2(1.0, 1.0)
        };

        icosahedron.material = materials['illum_' + this.shading_alg];

        current_scene.models.push(icosahedron);     
        
        // Die animation stuffersss
        let angle = 0.0;
        let orbit_radius = 3.0;
        let orbit_speed = 0.6;
        let roll_speed = 2.5;

        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => {
            // update models and lights here (if needed)
            // ...
            
            // Time elapsed since the previous frame
            let dt = this.engine.getDeltaTime() / 1000.0;

            // Update the orbit angle
            angle += orbit_speed * dt;

            // Move the icosahedron in a circle
            icosahedron.position.x = orbit_radius * Math.cos(angle);
            icosahedron.position.z = orbit_radius * Math.sin(angle);

            // Calculate the rolling axis
            let axis = new Vector3(
                Math.cos(angle),
                0.0,
                Math.sin(angle)
            );

            // Rotate the icosahedron in world space
            icosahedron.rotate(axis, roll_speed * dt, 1);

            // Adjust height so the die stays above the flat ground
            icosahedron.computeWorldMatrix(true);

            let min_y = icosahedron.getBoundingInfo().boundingBox.minimumWorld.y;
            icosahedron.position.y -= min_y;

            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }
    

    updateShaderUniforms(scene_idx, shader) {
        let current_scene = this.scenes[scene_idx];
        shader.setVector3('camera_position', current_scene.camera.position);
        shader.setColor3('ambient', current_scene.scene.ambientColor);
        shader.setInt('num_lights', current_scene.lights.length);
        let light_positions = [];
        let light_colors = [];
        current_scene.lights.forEach((light) => {
            light_positions.push(light.position.x, light.position.y, light.position.z);
            light_colors.push(light.diffuse);
        });
        shader.setArray3('light_positions', light_positions);
        shader.setColor3Array('light_colors', light_colors);
    }

    getActiveScene() {
        return this.scenes[this.active_scene].scene;
    }
    
    setActiveScene(idx) {
        this.active_scene = idx;
        this.active_light = 0;
    }

    setShadingAlgorithm(algorithm) {
        this.shading_alg = algorithm;

        this.scenes.forEach((scene) => {
            let materials = scene.materials;
            let ground_mesh = scene.ground_mesh;

            ground_mesh.material = materials['ground_' + this.shading_alg];
            scene.models.forEach((model) => {
                model.material = materials['illum_' + this.shading_alg];
            });
        });
    }

    setHeightScale(scale) {
        this.scenes.forEach((scene) => {
            let ground_mesh = scene.ground_mesh;
            ground_mesh.metadata.height_scalar = scale;
        });
    }

    setActiveLight(idx) {
        console.log(idx);
        this.active_light = idx;
    }
}

export { Renderer }
