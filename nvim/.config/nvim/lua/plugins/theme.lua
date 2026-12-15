return {
  {
    'folke/tokyonight.nvim',
    lazy = false,
    priority = 1000,
    opts = {
      style = 'night', -- matches ghostty's dark blue-grey default
      on_colors = function(colors)
        -- match ghostty's background (#20242b, darker than stock)
        colors.bg = '#20242b'
        colors.bg_dark = '#191d23'
        colors.bg_float = '#191d23'
        colors.bg_popup = '#191d23'
        colors.bg_sidebar = '#20242b'
        colors.bg_statusline = '#191d23'
        -- match ghostty's default foreground (near-white) instead of
        -- tokyonight's light-blue fg
        colors.fg = '#e6e6e6'
        colors.fg_dark = '#a9b1d6'
      end,
    },
    config = function(_, opts)
      require('tokyonight').setup(opts)
      vim.cmd.colorscheme('tokyonight')
    end,
  },
}
