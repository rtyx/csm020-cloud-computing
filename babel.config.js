export default {
    presets: [
        [
            '@babel/preset-env',
            {
                targets: {
                    node: 'current',
                },
                modules: false,
            },
        ],
    ],
    env: {
        test: {
            presets: [
                [
                    '@babel/preset-env',
                    {
                        targets: {
                            node: 'current',
                        },
                        modules: 'auto',
                    },
                ],
            ],
        },
    },
    retainLines: true,
    comments: true,
};
