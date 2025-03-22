export default {
    presets: [
        [
            '@babel/preset-env',
            {
                targets: {
                    node: 'current',
                },
                modules: 'auto',
                useBuiltIns: 'usage',
                corejs: '3.0.0',
            },
        ],
    ],
    ignore: ['node_modules', 'dist'],
};
