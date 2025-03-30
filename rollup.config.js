import { babel } from '@rollup/plugin-babel';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';

export default {
    input: 'src/server.js',
    output: {
        dir: 'dist',
        format: 'es',
        sourcemap: true,
        preserveModules: true,
        preserveModulesRoot: 'src',
    },
    external: [
        /node_modules/,
        'express',
        'mongoose',
        'dotenv',
        'cors',
        'express-session',
        'express-validator',
        'jsonwebtoken',
        'passport',
        'passport-jwt',
    ],
    plugins: [
        nodeResolve({
            preferBuiltins: true,
            exportConditions: ['node'],
        }),
        commonjs(),
        json(),
        babel({
            babelHelpers: 'bundled',
            exclude: 'node_modules/**',
            comments: true,
        }),
    ],
};
