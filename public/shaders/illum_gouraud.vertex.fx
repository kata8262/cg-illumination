#version 300 es
precision highp float;

// Attributes
in vec3 position;
in vec3 normal;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;
// material
uniform vec2 texture_scale;
uniform float mat_shininess;
// camera
uniform vec3 camera_position;
// lights
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

// Output
out vec2 model_uv;
out vec3 diffuse_illum;
out vec3 specular_illum;

void main() {

    // Vertex position in world space
    vec4 world_pos = world * vec4(position, 1.0);

    // Surface normal
    vec3 N = normalize(transpose(inverse(mat3(world))) * normal);

    // Direction toward the light source
    vec3 L = normalize(light_positions[0] - world_pos.xyz);

    // Direction toward the viewer
    vec3 V = normalize(camera_position - world_pos.xyz);

    // Reflected light direction
    vec3 R = reflect(-L, N);    
    
    // Pass diffuse and specular illumination onto the fragment shader
    float diffuse = max(dot(N, L), 0.0);
    diffuse_illum = light_colors[0] * diffuse;

    float specular = 0.0;
    if (diffuse > 0.0) {
        specular = pow(max(dot(R, V), 0.0), mat_shininess);
    }
    specular_illum = light_colors[0] * specular;

    // Pass vertex texcoord onto the fragment shader
    model_uv = uv;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * world * vec4(position, 1.0);
}
