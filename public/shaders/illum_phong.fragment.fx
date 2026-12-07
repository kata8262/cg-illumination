#version 300 es
precision mediump float;

// Input
in vec3 model_position;
in vec3 model_normal;
in vec2 model_uv;

// Uniforms
// material
uniform vec3 mat_color;
uniform vec3 mat_specular;
uniform float mat_shininess;
uniform sampler2D mat_texture;
// camera
uniform vec3 camera_position;
// lights
uniform vec3 ambient; // Ia
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

// Output
out vec4 FragColor;

void main() {
    vec3 model_color = mat_color * texture(mat_texture, model_uv).rgb;

    // Re-normalize since interpolation shortens the normal
    vec3 N = normalize(model_normal);

    // Directions toward the light and the viewer, and reflected light direction
    
    vec3 V = normalize(camera_position - model_position);
    vec3 Ia = ambient * model_color;
    vec3 Id = vec3(0.0);
    vec3 Is = vec3(0.0);

    for (int i = 0; i < min(num_lights,8); i++) {
        vec3 L = normalize(light_positions[i] - model_position);
        vec3 R = reflect(-L, N);

        float diffuse = max(dot(N, L), 0.0);
        Id += light_colors[i] * diffuse * model_color;

        float specular = 0.0;

        if (diffuse > 0.0) {
            specular = pow(max(dot(R, V), 0.0), mat_shininess);
        }
        Is += light_colors[i] * specular * mat_specular;
    }
    // Color
    FragColor = vec4(Ia + Id + Is, 1.0);
}
